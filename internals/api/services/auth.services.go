package services

import (
	"context"
	"errors"
	"log"
	"net/netip"
	"strings"
	"time"

	"github.com/ixismail/backend-deploify/internals/api/dtos"
	"github.com/ixismail/backend-deploify/internals/api/utils"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/bcrypt"
	"github.com/ixismail/backend-deploify/internals/api/utils/jwt"
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/ixismail/backend-deploify/internals/database/repository"
	"github.com/ixismail/backend-deploify/internals/mailer"
	"github.com/ixismail/backend-deploify/internals/worker"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

// AuthService encapsulates the business logic for user authentication.
type AuthService struct {
	repo                 *repository.Queries
	taskProducer         *worker.Producer
	Envs                 *env.Config
}

// NewAuthService creates a new instance of AuthService.
func NewAuthService(repo *repository.Queries, taskProducer *worker.Producer, envs *env.Config) *AuthService {
	return &AuthService{
		repo:                 repo,
		taskProducer:         taskProducer,
		Envs:                 envs,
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

	token := utils.GenerateToken(60) // Generate Verify Email Token
	tokenExpiry := utils.GenerateExpiryTime(30) // Generate Verify Email Token Expiry
	hashedPassword, _ := bcrypt.HashPassword(req.Password) // Hash Password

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
			return apperr.NewBadRequest("The email verification link is invalid or has expired. Try signing up again.")
		}
		return apperr.NewInternal(err, "Failed to verify email.")
	}

	return nil
}

func (s *AuthService) Login(ctx context.Context, req dtos.LoginRequest, userAgent string, clientIp string) ( string, string, error) {

	// Sanitize & Normalize Incoming Data
	req.Email = strings.ToLower(strings.TrimSpace(req.Email))

	// Fetch user by email
	user, err := s.repo.GetUserByEmail(ctx, req.Email)
	if err != nil {
		return "", "", apperr.NewUnauthorized("Invalid email or password.")
	}

	// Ensure the user's email has been verified
	if !user.IsVerified {
		return "", "", apperr.NewUnauthorized("Please verify your email address before logging in.")
	}

	// Ensure the user has a password set (not a social-only account)
	if !user.PasswordHash.Valid || user.PasswordHash.String == "" {
		return "", "", apperr.NewUnauthorized("This account was created via social login. Please sign in with your social provider.")
	}

	// Verify Password
	if err := bcrypt.VerifyPassword(user.PasswordHash.String, req.Password); err != nil {
		return "", "", apperr.NewUnauthorized("Invalid email or password.")
	}

	// Generate Access & Refresh JWT Tokens
	accessToken, err := jwt.GenerateAccessToken(user.ID, s.Envs)
	if err != nil {
		log.Printf("ERROR: Failed to generate session tokens for user %s: %v\n", user.ID, err)
		return "", "", apperr.NewInternal(err, "Something went wrong. Please! Try agian.")
	}
	refreshToken, err := jwt.GenerateRefreshToken(user.ID, s.Envs)
	if err != nil {
		log.Printf("ERROR: Failed to generate session tokens for user %s: %v\n", user.ID, err)
		return "", "",  apperr.NewInternal(err, "Something went wrong. Please! Try agian.")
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
		RefreshToken: utils.HashToken(refreshToken),
		UserAgent:    pgtype.Text{String: userAgent, Valid: true},
		ClientIp:     cIP,
		ExpiresAt:    pgtype.Timestamptz{Time: time.Now().Add(7 * 24 * time.Hour), Valid: true},
	})
	if err != nil {
		log.Printf("ERROR: Failed to Create Session for user %s: %v\n", user.ID, err)
		return "", "", apperr.NewInternal(err, "Something went wrong. Please! Try agian.")
	}

	// Build Login Response DTO
	// responseDTO := dtos.LoginResponse{
	// 	AccessToken: accessToken,
	// 	User: dtos.UserResponse{
	// 		ID:         user.ID,
	// 		FullName:   user.FullName.String,
	// 		Email:      user.Email,
	// 		IsVerified: user.IsVerified,
	// 		AvatarUrl:  user.AvatarUrl,
	// 	},
	// }

	sessionToken, err := jwt.GenerateSession(user.ID, user.Email, accessToken, refreshToken, s.Envs)
	if err != nil {
		log.Printf("ERROR: Failed to generate session tokens for user %s: %v\n", user.ID, err)
		return "", "", apperr.NewInternal(err, "Something went wrong. Please! Try agian.")
	}

	return sessionToken, user.ID.String(), nil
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
		"ActionURL": s.Envs.FrontendBaseUrl + "/reset-password?token=" + token,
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
			return apperr.NewBadRequest("The password reset link is invalid or has expired. Try requesting a reset again.")
		}
		return apperr.NewInternal(err, "Failed to reset password. Please try again later.")
	}

	return nil
}

func (s *AuthService) RefreshAccessToken(ctx context.Context, sessionToken string) (string, error) {

	// Validate the session token JWT signature and expiry (it's okay if access token inside is expired)
	claims, err := jwt.ValidateSessionToken(sessionToken, s.Envs)
	if err != nil {
		return "", apperr.NewUnauthorized("Invalid or expired session token.")
	}

	// Look up the session by the hashed refresh token (ensures it hasn't been revoked)
	oldHash := utils.HashToken(claims.RefreshToken)
	session, err := s.repo.GetSessionByToken(ctx, oldHash)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return "", apperr.NewUnauthorized("Session not found or has been revoked.")
		}
		return "", apperr.NewInternal(err, "Failed to validate session.")
	}

	// Generate a new access token
	newAccessToken, err := jwt.GenerateAccessToken(session.UserId, s.Envs)
	if err != nil {
		log.Printf("ERROR: Failed to generate access token for user %s: %v\n", session.UserId, err)
		return "", apperr.NewInternal(err, "Failed to generate access token.")
	}

	// Generate a new refresh token (token rotation — old token is now invalid)
	newRefreshToken, err := jwt.GenerateRefreshToken(session.UserId, s.Envs)
	if err != nil {
		log.Printf("ERROR: Failed to generate refresh token for user %s: %v\n", session.UserId, err)
		return "", apperr.NewInternal(err, "Failed to generate refresh token.")
	}

	// Rotate the session: replace old hash with new hash and extend expiry
	err = s.repo.RotateSessionToken(ctx, repository.RotateSessionTokenParams{
		RefreshToken:   oldHash,
		RefreshToken_2: utils.HashToken(newRefreshToken),
		ExpiresAt:      pgtype.Timestamptz{Time: time.Now().Add(7 * 24 * time.Hour), Valid: true},
	})
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to rotate session token.")
	}

	// Generate a new session token
	newSessionToken, err := jwt.GenerateSession(session.UserId, session.Email, newAccessToken, newRefreshToken, s.Envs)
	if err != nil {
		log.Printf("ERROR: Failed to generate session token for user %s: %v\n", session.UserId, err)
		return "", apperr.NewInternal(err, "Failed to generate session token.")
	}

	return newSessionToken, nil
}

func (s *AuthService) Logout(ctx context.Context, sessionToken string) error {

	claims, err := jwt.ValidateSessionToken(sessionToken, s.Envs)
	if err != nil {
		return apperr.NewUnauthorized("Invalid session token.")
	}

	// Delete the session matching the hashed refresh token
	tokenHash := utils.HashToken(claims.RefreshToken)
	_, err = s.repo.DeleteSessionByToken(ctx, tokenHash)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return apperr.NewUnauthorized("Session not found or already expired.")
		}
		return apperr.NewInternal(err, "Failed to logout.")
	}

	return nil
}

func (s *AuthService) LogoutAllDevices(ctx context.Context, sessionToken string) error {

	claims, err := jwt.ValidateSessionToken(sessionToken, s.Envs)
	if err != nil {
		return apperr.NewUnauthorized("Invalid session token.")
	}

	// Delete the current session to get the userId
	tokenHash := utils.HashToken(claims.RefreshToken)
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

func (s *AuthService) GetUserById(ctx context.Context, id string) (dtos.UserResponse, error) {
	var pgId pgtype.UUID
	err := pgId.Scan(id)
	if err != nil {
		return dtos.UserResponse{}, apperr.NewBadRequest("Invalid user ID format.")
	}

	user, err := s.repo.GetUserById(ctx, pgId)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return dtos.UserResponse{}, apperr.NewNotFound("User not found.")
		}
		return dtos.UserResponse{}, apperr.NewInternal(err, "Failed to retrieve user.")
	}

	return dtos.UserResponse{
		ID:         user.ID,
		FullName:   user.FullName.String,
		Email:      user.Email,
		IsVerified: user.IsVerified,
		AvatarUrl:  user.AvatarUrl,
	}, nil
}