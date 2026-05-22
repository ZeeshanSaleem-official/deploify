package services

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/netip"
	"strings"
	"time"

	"github.com/ixismail/backend-deploify/internals/api/dtos"
	"github.com/ixismail/backend-deploify/internals/api/utils"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/bcrypt"
	"github.com/ixismail/backend-deploify/internals/api/utils/jwt"
	"github.com/ixismail/backend-deploify/internals/config"
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/ixismail/backend-deploify/internals/database/repository"
	"github.com/ixismail/backend-deploify/internals/mailer"
	"github.com/ixismail/backend-deploify/internals/worker"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"golang.org/x/oauth2"
)

// AuthService encapsulates the business logic for user authentication.
// It interacts with the database repository, external OAuth providers (GitHub, GitLab, Bitbucket),
// and background task producers.
type AuthService struct {
	repo                 *repository.Queries
	taskProducer         *worker.Producer
	Envs                 *env.Config
	githubOauthConfig    *oauth2.Config
	gitlabOauthConfig    *oauth2.Config
	bitbucketOauthConfig *oauth2.Config
}

// NewAuthService creates a new instance of AuthService.
// It initializes the OAuth2 configurations for GitHub, GitLab, and Bitbucket
// using the provided environment variables.
func NewAuthService(repo *repository.Queries, taskProducer *worker.Producer, envs *env.Config) *AuthService {
	return &AuthService{
		repo:                 repo,
		taskProducer:         taskProducer,
		Envs:                 envs,
		githubOauthConfig:    config.NewGithubOAuth(envs),
		gitlabOauthConfig:    config.NewGitlabOAuth(envs),
		bitbucketOauthConfig: config.NewBitbucketOAuth(envs),
	}
}

func (s *AuthService) Register(ctx context.Context, req dtos.RegisterRequest) (dtos.RegisterResponse, error) {
	
	// Sanitize & Normalize Incoming Data
	req.FullName = strings.TrimSpace(req.FullName)
	req.Email = strings.ToLower(strings.TrimSpace(req.Email))

	// Check if user already exists
	existingUser, err := s.repo.GetUserByEmail(ctx, req.Email)
	// If user exists and is verified
	if err == nil && existingUser.IsVerified {
		return dtos.RegisterResponse{}, apperr.NewConflict("A user with this email address already exists.")
	}

	// Generate Verify Email Token
	token := utils.GenerateToken(32)
	// Generate Verify Email Token Expiry
	tokenExpiry := utils.GenerateExpiryTime(30)
	// Hash Password
	hashedPassword, _ := bcrypt.HashPassword(req.Password)

	var finalUser dtos.RegisterResponse

	// If User Exists But Not Verified
	if err == nil && !existingUser.IsVerified {
		// Update Unverified User
		u, err := s.repo.UpdateUnverifiedUser(ctx, repository.UpdateUnverifiedUserParams{
			Email:                  req.Email,
			FullName:               pgtype.Text{String: req.FullName, Valid: true},
			PasswordHash:           pgtype.Text{String: hashedPassword, Valid: true},
			VerifyEmailToken:       pgtype.Text{String: token, Valid: true},
			VerifyEmailTokenExpiry: pgtype.Timestamptz{Time: tokenExpiry, Valid: true},
		})
		if err != nil {
			return dtos.RegisterResponse{}, apperr.NewInternal(err, "Failed to create user")
		}

		finalUser = dtos.RegisterResponse{ID: u.ID}

	// If User Does Not Exist or Not Verified
	} else {
		// Insert New User
		u, err := s.repo.RegisterUserInDB(ctx, repository.RegisterUserInDBParams{
			Email:                  req.Email,
			FullName:               pgtype.Text{String: req.FullName, Valid: true},
			PasswordHash:           pgtype.Text{String: hashedPassword, Valid: true},
			VerifyEmailToken:       pgtype.Text{String: token, Valid: true},
			VerifyEmailTokenExpiry: pgtype.Timestamptz{Time: tokenExpiry, Valid: true},
		})
		if err != nil {
			// PostgreSQL Duplicate Key Error
			if strings.Contains(err.Error(), "23505") {
				return dtos.RegisterResponse{}, apperr.NewConflict("A user with this email address already exists.")
			}
			return dtos.RegisterResponse{}, apperr.NewInternal(err, "Failed to create user")
		}

		finalUser = dtos.RegisterResponse{ID: u.ID}
	}

	// Queue Email
	emailBody, _ := mailer.RenderTemplate("verify_email.html", map[string]string{
		"Name": req.FullName, 
		"ActionURL": s.Envs.FrontendBaseUrl + "/verify-email?token=" + token,
	})
	_ = s.taskProducer.EnqueueSendEmailTask(ctx, mailer.EmailPayload{
		To: req.Email, 
		Subject: "Verify Your Email", 
		Body: emailBody,
	})

	// Return Success Response
	return finalUser, nil
}

func (s *AuthService) VerifyEmail(ctx context.Context, req dtos.VerifyEmailRequest) error {

	// Sanitize & Normalize Incoming Data
	req.Token = strings.TrimSpace(req.Token)

	// Single DB Call: Verify token, check expiry, and update verified status
	_, err := s.repo.VerifyUserEmailWithToken(ctx, pgtype.Text{String: req.Token, Valid: true})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return apperr.NewBadRequest("The verify email token is invalid or has expired.")
		}
		return apperr.NewInternal(err, "Failed to verify email.")
	}

	return nil
}

// hashToken returns a hex-encoded SHA-256 hash of the given token.
// We store the hash in the database so a DB breach does not expose raw refresh tokens.
func hashToken(token string) string {
	h := sha256.Sum256([]byte(token))
	return hex.EncodeToString(h[:])
}

func (s *AuthService) Login(ctx context.Context, req dtos.LoginRequest, userAgent string, clientIp string) (dtos.LoginResponse, string, error) {

	// Sanitize & Normalize Incoming Data
	req.Email = strings.ToLower(strings.TrimSpace(req.Email))

	// Fetch user by email
	user, err := s.repo.GetUserByEmail(ctx, req.Email)
	if err != nil {
		return dtos.LoginResponse{}, "", apperr.NewUnauthorized("Invalid email or password.")
	}

	// Ensure the user's email has been verified
	if !user.IsVerified {
		return dtos.LoginResponse{}, "", apperr.NewUnauthorized("Please verify your email address before logging in.")
	}

	// Ensure the user has a password set (not a social-only account)
	if !user.PasswordHash.Valid || user.PasswordHash.String == "" {
		return dtos.LoginResponse{}, "", apperr.NewUnauthorized("This account was created via social login. Please sign in with your social provider.")
	}

	// Verify Password
	if err := bcrypt.VerifyPassword(user.PasswordHash.String, req.Password); err != nil {
		return dtos.LoginResponse{}, "", apperr.NewUnauthorized("Invalid email or password.")
	}

	// Generate Access & Refresh JWT Tokens
	accessToken, err := jwt.GenerateAccessToken(user.ID, user.FullName.String, user.Email, s.Envs)
	if err != nil {
		return dtos.LoginResponse{}, "", apperr.NewInternal(err, "Failed to generate session tokens.")
	}

	refreshToken, err := jwt.GenerateRefreshToken(user.ID, user.FullName.String, user.Email, s.Envs)
	if err != nil {
		return dtos.LoginResponse{}, "", apperr.NewInternal(err, "Failed to generate session tokens.")
	}

	var cIP *netip.Addr
	if clientIp != "" {
		if parsedIP, err := netip.ParseAddr(clientIp); err == nil {
			cIP = &parsedIP
		}
	}

	// Create Session
	_, err = s.repo.CreateSession(ctx, repository.CreateSessionParams{
		UserId:       user.ID,
		RefreshToken: hashToken(refreshToken),
		UserAgent:    pgtype.Text{String: userAgent, Valid: true},
		ClientIp:     cIP,
		ExpiresAt:    pgtype.Timestamptz{Time: time.Now().Add(7 * 24 * time.Hour), Valid: true},
	})
	if err != nil {
		return dtos.LoginResponse{}, "", apperr.NewInternal(err, "Failed to initialize secure session.")
	}

	// Build Login Response DTO
	responseDTO := dtos.LoginResponse{
		AccessToken: accessToken,
		User: dtos.UserResponse{
			ID:         user.ID,
			FullName:   user.FullName.String,
			Email:      user.Email,
			IsVerified: user.IsVerified,
			AvatarUrl:  user.AvatarUrl,
		},
	}

	return responseDTO, refreshToken, nil
}

func (s *AuthService) RequestPasswordReset(ctx context.Context, req dtos.RequestPassResetRequest) error {
	// Sanitize & Normalize Incoming Data
	req.Email = strings.ToLower(strings.TrimSpace(req.Email))

	// Generate Reset Password Token & Expiry
	token := utils.GenerateToken(60)
	tokenExpiry := utils.GenerateExpiryTime(30)

	// Update User Reset Token & Expiry
	user, err := s.repo.SetUserResetToken(ctx, repository.SetUserResetTokenParams{
		Email:                req.Email,
		ResetPassToken:       pgtype.Text{String: token, Valid: true},
		ResetPassTokenExpiry: pgtype.Timestamptz{Time: tokenExpiry, Valid: true},
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return apperr.NewNotFound("User not found with this email address.")
		}
		return apperr.NewInternal(err, "Failed to set reset token.")
	}

	// Queue Email
	emailBody, _ := mailer.RenderTemplate("reset_password.html", map[string]string{
		"Name":      user.FullName.String,
		"ActionURL": s.Envs.FrontendBaseUrl + "/reset-pass?token=" + token,
	})
	_ = s.taskProducer.EnqueueSendEmailTask(ctx, mailer.EmailPayload{
		To:      user.Email,
		Subject: "Reset Your Password",
		Body:    emailBody,
	})

	return nil
}

func (s *AuthService) ResetPassword(ctx context.Context, req dtos.ResetPasswordRequest) error {
	// Sanitize & Normalize Incoming Data
	req.Token = strings.TrimSpace(req.Token)

	// Hash New Password
	hashedPassword, err := bcrypt.HashPassword(req.NewPassword)
	if err != nil {
		return apperr.NewInternal(err, "Failed to secure new password. Please try again.")
	}

	// Update User Password, Clear Token, and Delete Sessions all in one query
	_, err = s.repo.ResetUserPassword(ctx, repository.ResetUserPasswordParams{
		ResetPassToken: pgtype.Text{String: req.Token, Valid: true},
		PasswordHash:   pgtype.Text{String: hashedPassword, Valid: true},
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return apperr.NewBadRequest("Invalid or expired reset token.")
		}
		return apperr.NewInternal(err, "Failed to reset password. Please try again later.")
	}

	return nil
}

func (s *AuthService) RefreshAccessToken(ctx context.Context, rawRefreshToken string) (string, string, error) {

	// Validate the refresh token JWT signature and expiry
	_, err := jwt.ValidateRefreshToken(rawRefreshToken, s.Envs)
	if err != nil {
		return "", "", apperr.NewUnauthorized("Invalid or expired refresh token.")
	}

	// Look up the session by the hashed token (ensures it hasn't been revoked)
	oldHash := hashToken(rawRefreshToken)
	session, err := s.repo.GetSessionByToken(ctx, oldHash)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return "", "", apperr.NewUnauthorized("Session not found or has been revoked.")
		}
		return "", "", apperr.NewInternal(err, "Failed to validate session.")
	}

	// Generate a new access token with fresh user data from the DB
	newAccessToken, err := jwt.GenerateAccessToken(session.UserId,
		session.FullName.String,
		session.Email,
		s.Envs)
	if err != nil {
		return "", "", apperr.NewInternal(err, "Failed to generate access token.")
	}

	// Generate a new refresh token (token rotation — old token is now invalid)
	newRefreshToken, err := jwt.GenerateRefreshToken(session.UserId, session.FullName.String, session.Email, s.Envs)
	if err != nil {
		return "", "", apperr.NewInternal(err, "Failed to generate refresh token.")
	}

	// Rotate the session: replace old hash with new hash and extend expiry
	err = s.repo.RotateSessionToken(ctx, repository.RotateSessionTokenParams{
		RefreshToken:   oldHash,
		RefreshToken_2: hashToken(newRefreshToken),
		ExpiresAt:      pgtype.Timestamptz{Time: time.Now().Add(7 * 24 * time.Hour), Valid: true},
	})
	if err != nil {
		return "", "", apperr.NewInternal(err, "Failed to rotate session token.")
	}

	return newAccessToken, newRefreshToken, nil
}

func (s *AuthService) Logout(ctx context.Context, rawRefreshToken string) error {

	// Delete the session matching the hashed refresh token
	tokenHash := hashToken(rawRefreshToken)
	_, err := s.repo.DeleteSessionByToken(ctx, tokenHash)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return apperr.NewUnauthorized("Session not found or already expired.")
		}
		return apperr.NewInternal(err, "Failed to logout.")
	}

	return nil
}

func (s *AuthService) LogoutAllDevices(ctx context.Context, rawRefreshToken string) error {

	// Delete the current session to get the userId
	tokenHash := hashToken(rawRefreshToken)
	userId, err := s.repo.DeleteSessionByToken(ctx, tokenHash)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return apperr.NewUnauthorized("Session not found or already expired.")
		}
		return apperr.NewInternal(err, "Failed to logout.")
	}

	// Delete all remaining sessions for this user
	err = s.repo.DeleteAllUserSessions(ctx, userId)
	if err != nil {
		return apperr.NewInternal(err, "Failed to logout from all devices.")
	}

	return nil
}

// GetGithubAuthURL generates the authorization URL for GitHub OAuth2 flow.
// It takes a state string to prevent CSRF attacks.
// State is a token that the github returns back to the backend after the user authorizes the app.
// This is used to verify that the request is coming from the same client that initiated the request.
func (s *AuthService) GetGithubAuthURL(state string) string {
	return s.githubOauthConfig.AuthCodeURL(state)
}

// GithubUser represents the relevant user information retrieved from GitHub's API.
type GithubUser struct {
	Login     string `json:"login"`
	ID        int64  `json:"id"`
	AvatarURL string `json:"avatar_url"`
	Name      string `json:"name"`
	Email     string `json:"email"`
}

// fetchGithubUser retrieves the user's profile and primary email from GitHub
// using the provided OAuth2 access token.
func (s *AuthService) fetchGithubUser(ctx context.Context, accessToken string) (*GithubUser, error) {
	// Create a new HTTP GET request to fetch the user's profile from GitHub's API.
	req, err := http.NewRequestWithContext(ctx, "GET", "https://api.github.com/user", nil)
	if err != nil {
		return nil, err
	}
	// Attach the OAuth2 access token as a Bearer token in the Authorization header.
	req.Header.Set("Authorization", "Bearer "+accessToken)

	// Execute the HTTP request.
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("github api returned status %d", resp.StatusCode)
	}

	// Read the response body containing the user's JSON data.
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	// Parse the JSON data into the GithubUser struct.
	var user GithubUser
	if err := json.Unmarshal(body, &user); err != nil {
		return nil, err
	}

	// If the user's public profile doesn't include an email, we need to make an additional API call to fetch their emails.
	if user.Email == "" {
		reqEmail, _ := http.NewRequestWithContext(ctx, "GET", "https://api.github.com/user/emails", nil)
		// Again, attach the Bearer token for authorization.
		reqEmail.Header.Set("Authorization", "Bearer "+accessToken)
		respEmail, errEmail := http.DefaultClient.Do(reqEmail)
		if errEmail == nil {
			defer respEmail.Body.Close()
			if respEmail.StatusCode == http.StatusOK {
				var emails []struct {
					Email    string `json:"email"`
					Primary  bool   `json:"primary"`
					Verified bool   `json:"verified"`
				}
				bodyEmail, _ := io.ReadAll(respEmail.Body)
				json.Unmarshal(bodyEmail, &emails)
				// Iterate through the fetched emails and find the one that is both primary and verified.
				for _, e := range emails {
					if e.Primary && e.Verified {
						// Assign the primary, verified email to our user object.
						user.Email = e.Email
						break
					}
				}
			}
		}
	}

	if user.Email == "" {
		return nil, fmt.Errorf("no verified email found in github account")
	}

	return &user, nil
}

// ContinueWithGithub handles the core logic for authenticating a user via GitHub.
// It exchanges the authorization code for an access token, fetches the user's profile,
// registers a new user or links to an existing one, stores OAuth credentials,
// and creates a new user session. Returns the generated session refresh token.
func (s *AuthService) ContinueWithGithub(ctx context.Context, code string, userAgent string, clientIp string) (string, error) {
	// Exchange the authorization code received from the callback for an OAuth2 access token.
	token, err := s.githubOauthConfig.Exchange(ctx, code)
	fmt.Println(token)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to exchange token")
	}

	// Fetch the user's profile and email from GitHub using the obtained access token.
	githubUser, err := s.fetchGithubUser(ctx, token.AccessToken)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to fetch user data")
	}

	// Normalize the email address to ensure consistent lookups in the database.
	email := strings.ToLower(strings.TrimSpace(githubUser.Email))
	
	// Check if a user with this email already exists in our database.
	existingUser, err := s.repo.GetUserByEmail(ctx, email)
	var userID pgtype.UUID
	
	if err != nil {
		// If the user does not exist, create a new user record.
		newUser, err := s.repo.CreateUser(ctx, repository.CreateUserParams{
			Email:      email,
			FullName:   pgtype.Text{String: githubUser.Name, Valid: githubUser.Name != ""},
			AvatarUrl:  pgtype.Text{String: githubUser.AvatarURL, Valid: githubUser.AvatarURL != ""},
			IsVerified: true,
		})
		if err != nil {
			return "", apperr.NewInternal(err, "Failed to create user")
		}
		// Capture the newly generated user ID.
		userID = newUser.ID
	} else {
		// If the user already exists, simply use their existing ID.
		userID = existingUser.ID
	}

	// Convert the GitHub provider user ID to a string for consistency in our database.
	providerUserId := fmt.Sprintf("%d", githubUser.ID)
	// Check if this specific GitHub account is already linked to a user.
	oauthConn, err := s.repo.GetUserOAuthConnection(ctx, repository.GetUserOAuthConnectionParams{
		Provider:       "github",
		ProviderUserId: providerUserId,
	})

	// Determine the expiration time for the OAuth access token, if provided.
	var expiresAt pgtype.Timestamptz
	if !token.Expiry.IsZero() {
		expiresAt = pgtype.Timestamptz{Time: token.Expiry, Valid: true}
	}

	if err != nil {
		// If the OAuth connection doesn't exist in our DB, create a new link between the user and GitHub.
		_, err = s.repo.CreateUserOAuthConnection(ctx, repository.CreateUserOAuthConnectionParams{
			UserId:                       userID,
			Provider:                     "github",
			ProviderUserId:               providerUserId,
			ProviderUsername:             githubUser.Login,
			ProviderAccessToken:          token.AccessToken,
			ProviderRefreshToken:         pgtype.Text{String: token.RefreshToken, Valid: token.RefreshToken != ""},
			ProviderAccessTokenExpiresAt: expiresAt,
		})
		if err != nil {
			return "", apperr.NewInternal(err, "Failed to link oauth connection")
		}
	} else {
		// If the connection already exists, update it with the latest access token and refresh token.
		_, err = s.repo.UpdateUserOAuthConnection(ctx, repository.UpdateUserOAuthConnectionParams{
			ID:                           oauthConn.ID,
			ProviderUsername:             githubUser.Login,
			ProviderAccessToken:          token.AccessToken,
			ProviderRefreshToken:         pgtype.Text{String: token.RefreshToken, Valid: token.RefreshToken != ""},
			ProviderAccessTokenExpiresAt: expiresAt,
		})
		if err != nil {
			return "", apperr.NewInternal(err, "Failed to update oauth connection")
		}
	}

	refreshToken := utils.GenerateToken(64)
	sessionExpiry := utils.GenerateExpiryTime(7 * 24 * 60) 

	var cIP *netip.Addr
	if clientIp != "" {
		if parsedIP, err := netip.ParseAddr(clientIp); err == nil {
			cIP = &parsedIP
		}
	}

	_, err = s.repo.CreateUserSession(ctx, repository.CreateUserSessionParams{
		UserId:       userID,
		RefreshToken: refreshToken,
		UserAgent:    pgtype.Text{String: userAgent, Valid: userAgent != ""},
		ClientIp:     cIP,
		ExpiresAt:    pgtype.Timestamptz{Time: sessionExpiry, Valid: true},
	})

	if err != nil {
		return "", apperr.NewInternal(err, "Failed to create session")
	}

	return refreshToken, nil
}