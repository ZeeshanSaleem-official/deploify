package services

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/netip"
	"strings"

	"github.com/ixismail/backend-deploify/internals/api/utils"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/jwt"
	"github.com/ixismail/backend-deploify/internals/config"
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/ixismail/backend-deploify/internals/database/repository"
	"github.com/jackc/pgx/v5/pgtype"
	"golang.org/x/oauth2"
)

type OAuthService struct {
	repo                 *repository.Queries
	Envs                 *env.Config
	githubOauthConfig    *oauth2.Config
	gitlabOauthConfig    *oauth2.Config
	bitbucketOauthConfig *oauth2.Config
}

func NewOAuthService(repo *repository.Queries, envs *env.Config) *OAuthService {
	return &OAuthService{
		repo:                 repo,
		Envs:                 envs,
		githubOauthConfig:    config.NewGithubOAuth(envs),
		gitlabOauthConfig:    config.NewGitlabOAuth(envs),
		bitbucketOauthConfig: config.NewBitbucketOAuth(envs),
	}
}

// GetGithubAuthURL generates the authorization URL for GitHub OAuth2 flow.
// It takes a state string to prevent CSRF attacks.
// State is a token that the github returns back to the backend after the user authorizes the app.
// This is used to verify that the request is coming from the same client that initiated the request.
func (s *OAuthService) GetGithubAuthURL(state string) string {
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
func (s *OAuthService) fetchGithubUser(ctx context.Context, accessToken string) (*GithubUser, error) {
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
// and creates a new user session. Returns the generated session token and user ID.
func (s *OAuthService) ContinueWithGithub(ctx context.Context, code string, userAgent string, clientIp string, currentUserId string) (string, string, error) {
	// Exchange the authorization code received from the callback for an OAuth2 access token.
	token, err := s.githubOauthConfig.Exchange(ctx, code)
	fmt.Println(token)
	if err != nil {
		return "", "", apperr.NewInternal(err, "Failed to exchange token")
	}

	// Fetch the user's profile and email from GitHub using the obtained access token.
	githubUser, err := s.fetchGithubUser(ctx, token.AccessToken)
	if err != nil {
		return "", "", apperr.NewInternal(err, "Failed to fetch user data")
	}

	// Normalize the email address to ensure consistent lookups in the database.
	email := strings.ToLower(strings.TrimSpace(githubUser.Email))
	
	var userID pgtype.UUID
	
	if currentUserId != "" {
		err := userID.Scan(currentUserId)
		if err != nil {
			return "", "", apperr.NewBadRequest("Invalid user ID format.")
		}
	} else {
		// Check if a user with this email already exists in our database.
		existingUser, err := s.repo.GetUserByEmail(ctx, email)
		
		if err != nil {
			// If the user does not exist, create a new user record.
			newUser, err := s.repo.CreateUser(ctx, repository.CreateUserParams{
				Email:      email,
				FullName:   pgtype.Text{String: githubUser.Name, Valid: githubUser.Name != ""},
				AvatarUrl:  pgtype.Text{String: githubUser.AvatarURL, Valid: githubUser.AvatarURL != ""},
				IsVerified: true,
			})
			if err != nil {
				return "", "", apperr.NewInternal(err, "Failed to create user")
			}
			// Capture the newly generated user ID.
			userID = newUser.ID
		} else {
			// If the user already exists, simply use their existing ID.
			userID = existingUser.ID
		}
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
			return "", "", apperr.NewInternal(err, "Failed to link oauth connection")
		}
	} else {
		if currentUserId != "" {
			connUserIdBytes, _ := oauthConn.UserId.Value()
			userIdBytes, _ := userID.Value()
			if connUserIdBytes != userIdBytes {
				return "", "", apperr.NewBadRequest("This GitHub account is already linked to another user.")
			}
		}

		// If the connection already exists, update it with the latest access token and refresh token.
		_, err = s.repo.UpdateUserOAuthConnection(ctx, repository.UpdateUserOAuthConnectionParams{
			ID:                           oauthConn.ID,
			ProviderUsername:             githubUser.Login,
			ProviderAccessToken:          token.AccessToken,
			ProviderRefreshToken:         pgtype.Text{String: token.RefreshToken, Valid: token.RefreshToken != ""},
			ProviderAccessTokenExpiresAt: expiresAt,
		})
		if err != nil {
			return "", "", apperr.NewInternal(err, "Failed to update oauth connection")
		}
	}

	refreshToken, err := jwt.GenerateRefreshToken(userID, s.Envs)
	if err != nil {
		return "", "", apperr.NewInternal(err, "Failed to generate refresh token")
	}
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
		return "", "", apperr.NewInternal(err, "Failed to create session")
	}

	sessionToken, err := jwt.GenerateSession(userID, email, token.AccessToken, refreshToken, s.Envs)
	if err != nil {
		log.Printf("ERROR: Failed to generate session tokens for user %s: %v\n", userID, err)
		return "", "", apperr.NewInternal(err, "Something went wrong. Please! Try agian.")
	}

	// Format UUID string for return
	var userIdStr string
	if b, err := userID.Value(); err == nil {
		userIdStr = b.(string)
	}

	return sessionToken, userIdStr, nil
}

// FetchGithubRepos retrieves the list of GitHub repositories for the connected user.
func (s *OAuthService) FetchGithubRepos(ctx context.Context, currentUserId string) ([]map[string]interface{}, error) {
	var userID pgtype.UUID
	if err := userID.Scan(currentUserId); err != nil {
		return nil, apperr.NewBadRequest("Invalid user ID")
	}

	oauthConn, err := s.repo.GetUserOAuthConnectionByUserId(ctx, repository.GetUserOAuthConnectionByUserIdParams{
		UserId:   userID,
		Provider: "github",
	})
	if err != nil {
		return nil, apperr.NewNotFound("GitHub account is not connected")
	}

	req, err := http.NewRequestWithContext(ctx, "GET", "https://api.github.com/user/repos?sort=updated&per_page=100", nil)
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to create request")
	}
	req.Header.Set("Authorization", "Bearer "+oauthConn.ProviderAccessToken)
	req.Header.Set("User-Agent", "Deploify")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to fetch repositories")
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("github api returned status %d", resp.StatusCode)
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to read response body")
	}

	var repos []map[string]interface{}
	if err := json.Unmarshal(body, &repos); err != nil {
		return nil, apperr.NewInternal(err, "Failed to parse repositories")
	}

	return repos, nil
}