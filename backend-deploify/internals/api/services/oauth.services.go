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

	"github.com/ixismail/backend-deploify/internals/api/dtos"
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

// fetchGithubUser retrieves the user's profile and primary email from GitHub
// using the provided OAuth2 access token.
func (s *OAuthService) fetchGithubUser(ctx context.Context, accessToken string) (*dtos.GithubUser, error) {
	// Create a new HTTP GET request to fetch the user's profile from GitHub's API.
	req, err := http.NewRequestWithContext(ctx, "GET", "https://api.github.com/user", nil)
	if err != nil {
		return nil, err
	}
	// Attach the OAuth2 access token as a Bearer token in the Authorization header.
	req.Header.Set("Authorization", "Bearer " + accessToken)

	// Execute the HTTP request.
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("github api returned status %d", resp.StatusCode)
	}

	// Parse the JSON data directly from the response body stream into the GithubUser struct.
	// This is more memory-efficient than reading the entire body into a byte slice first.
	var user dtos.GithubUser
	if err := json.NewDecoder(resp.Body).Decode(&user); err != nil {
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
				if err := json.NewDecoder(respEmail.Body).Decode(&emails); err == nil {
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
func (s *OAuthService) ContinueWithGithub(ctx context.Context, code string, userAgent string, clientIp string, currentUserId string) (string, error) {
	// Exchange the authorization code received from the callback for an OAuth2 access token.
	token, err := s.githubOauthConfig.Exchange(ctx, code)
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
	
	var userID pgtype.UUID
	
	if currentUserId != "" {
		err := userID.Scan(currentUserId)
		if err != nil {
			return "", apperr.NewBadRequest("Invalid user ID format.")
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
				return "", apperr.NewInternal(err, "Failed to create user")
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
			return "", apperr.NewInternal(err, "Failed to link oauth connection")
		}
	} else {
		// If the OAuth connection already exists, check if it belongs to the current user.
		if currentUserId != "" {
			connUserIdBytes, _ := oauthConn.UserId.Value()
			userIdBytes, _ := userID.Value()
			if connUserIdBytes != userIdBytes {
				return "", apperr.NewBadRequest("This GitHub account is already linked to another user.")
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
			return "", apperr.NewInternal(err, "Failed to update oauth connection")
		}
	}

	refreshToken, err := jwt.GenerateRefreshToken(userID, s.Envs)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to generate refresh token")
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
		RefreshToken: utils.HashToken(refreshToken),
		UserAgent:    pgtype.Text{String: userAgent, Valid: userAgent != ""},
		ClientIp:     cIP,
		ExpiresAt:    pgtype.Timestamptz{Time: sessionExpiry, Valid: true},
	})

	if err != nil {
		return "", apperr.NewInternal(err, "Failed to create session")
	}

	sessionToken, err := jwt.GenerateSession(userID, email, token.AccessToken, refreshToken, s.Envs)
	if err != nil {
		log.Printf("ERROR: Failed to generate session tokens for user %s: %v\n", userID, err)
		return "", apperr.NewInternal(err, "Something went wrong. Please! Try agian.")
	}

	return sessionToken, nil
}

// FetchGithubRepos retrieves the latest 5 GitHub repositories for the connected user.
func (s *OAuthService) FetchGithubRepos(ctx context.Context, currentUserId string) ([]dtos.GitRepositoryResponse, error) {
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

	req, err := http.NewRequestWithContext(ctx, "GET", "https://api.github.com/user/repos?sort=updated&per_page=100&affiliation=owner", nil)
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to create request")
	}
	req.Header.Set("Authorization", "Bearer "+oauthConn.ProviderAccessToken)
	req.Header.Set("User-Agent", "Deploify")
	req.Header.Set("Accept", "application/vnd.github+json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to fetch repositories")
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, apperr.NewInternal(fmt.Errorf("github api returned status %d", resp.StatusCode), "Failed to fetch repositories from GitHub")
	}

	var ghRepos []dtos.GitHubRepo
	if err := json.NewDecoder(resp.Body).Decode(&ghRepos); err != nil {
		return nil, apperr.NewInternal(err, "Failed to parse repositories")
	}

	result := make([]dtos.GitRepositoryResponse, 0, len(ghRepos))
	for i := range ghRepos {
		result = append(result, ghRepos[i].ToResponse())
	}

	return result, nil
}

// FetchProviderRepos is a unified method that dispatches to the correct
// provider-specific repo fetcher based on the provider name.
func (s *OAuthService) FetchProviderRepos(ctx context.Context, currentUserId string, provider string) ([]dtos.GitRepositoryResponse, error) {
	switch provider {
	case "github":
		return s.FetchGithubRepos(ctx, currentUserId)
	case "gitlab":
		return s.FetchGitlabRepos(ctx, currentUserId)
	case "bitbucket":
		return s.FetchBitbucketRepos(ctx, currentUserId)
	default:
		return nil, apperr.NewBadRequest("Unsupported provider: " + provider)
	}
}

// GetProviderAccessToken retrieves the user's access token for a given provider, refreshing it if necessary.
func (s *OAuthService) GetProviderAccessToken(ctx context.Context, currentUserId string, provider string) (string, error) {
	var userID pgtype.UUID
	if err := userID.Scan(currentUserId); err != nil {
		return "", apperr.NewBadRequest("Invalid user ID")
	}

	oauthConn, err := s.repo.GetUserOAuthConnectionByUserId(ctx, repository.GetUserOAuthConnectionByUserIdParams{
		UserId:   userID,
		Provider: provider,
	})
	if err != nil {
		return "", apperr.NewNotFound(fmt.Sprintf("%s account is not connected", provider))
	}

	oldToken := &oauth2.Token{
		AccessToken:  oauthConn.ProviderAccessToken,
		RefreshToken: oauthConn.ProviderRefreshToken.String,
		TokenType:    "Bearer",
	}
	if oauthConn.ProviderAccessTokenExpiresAt.Valid {
		oldToken.Expiry = oauthConn.ProviderAccessTokenExpiresAt.Time
	}

	var freshToken *oauth2.Token
	var tokenErr error

	switch provider {
	case "github":
		tokenSource := s.githubOauthConfig.TokenSource(ctx, oldToken)
		freshToken, tokenErr = tokenSource.Token()
	case "gitlab":
		tokenSource := s.gitlabOauthConfig.TokenSource(ctx, oldToken)
		freshToken, tokenErr = tokenSource.Token()
	case "bitbucket":
		tokenSource := s.bitbucketOauthConfig.TokenSource(ctx, oldToken)
		freshToken, tokenErr = tokenSource.Token()
	default:
		return "", apperr.NewBadRequest("Unsupported provider: " + provider)
	}

	if tokenErr != nil {
		return "", apperr.NewInternal(tokenErr, fmt.Sprintf("Failed to refresh %s access token. Please reconnect your account.", provider))
	}

	// If the token was refreshed, persist the new tokens in the database.
	if freshToken.AccessToken != oauthConn.ProviderAccessToken {
		var expiresAt pgtype.Timestamptz
		if !freshToken.Expiry.IsZero() {
			expiresAt = pgtype.Timestamptz{Time: freshToken.Expiry, Valid: true}
		}
		_, _ = s.repo.UpdateUserOAuthConnection(ctx, repository.UpdateUserOAuthConnectionParams{
			ID:                           oauthConn.ID,
			ProviderUsername:             oauthConn.ProviderUsername,
			ProviderAccessToken:          freshToken.AccessToken,
			ProviderRefreshToken:         pgtype.Text{String: freshToken.RefreshToken, Valid: freshToken.RefreshToken != ""},
			ProviderAccessTokenExpiresAt: expiresAt,
		})
	}

	return freshToken.AccessToken, nil
}

// FetchGitlabRepos retrieves the latest 5 GitLab repositories for the connected user.
func (s *OAuthService) FetchGitlabRepos(ctx context.Context, currentUserId string) ([]dtos.GitRepositoryResponse, error) {
	var userID pgtype.UUID
	if err := userID.Scan(currentUserId); err != nil {
		return nil, apperr.NewBadRequest("Invalid user ID")
	}

	oauthConn, err := s.repo.GetUserOAuthConnectionByUserId(ctx, repository.GetUserOAuthConnectionByUserIdParams{
		UserId:   userID,
		Provider: "gitlab",
	})
	if err != nil {
		return nil, apperr.NewNotFound("GitLab account is not connected")
	}

	// GitLab tokens expire after ~2 hours. Use oauth2.TokenSource to auto-refresh.
	oldToken := &oauth2.Token{
		AccessToken:  oauthConn.ProviderAccessToken,
		RefreshToken: oauthConn.ProviderRefreshToken.String,
		TokenType:    "Bearer",
	}
	if oauthConn.ProviderAccessTokenExpiresAt.Valid {
		oldToken.Expiry = oauthConn.ProviderAccessTokenExpiresAt.Time
	}

	tokenSource := s.gitlabOauthConfig.TokenSource(ctx, oldToken)
	freshToken, err := tokenSource.Token()
	if err != nil {
		log.Printf("[GitLab Debug] Token refresh failed for user %s: %v", currentUserId, err)
		return nil, apperr.NewInternal(err, "Failed to refresh GitLab access token. Please reconnect your GitLab account.")
	}

	// If the token was refreshed, persist the new tokens in the database.
	if freshToken.AccessToken != oauthConn.ProviderAccessToken {
		var expiresAt pgtype.Timestamptz
		if !freshToken.Expiry.IsZero() {
			expiresAt = pgtype.Timestamptz{Time: freshToken.Expiry, Valid: true}
		}
		_, _ = s.repo.UpdateUserOAuthConnection(ctx, repository.UpdateUserOAuthConnectionParams{
			ID:                           oauthConn.ID,
			ProviderUsername:             oauthConn.ProviderUsername,
			ProviderAccessToken:          freshToken.AccessToken,
			ProviderRefreshToken:         pgtype.Text{String: freshToken.RefreshToken, Valid: freshToken.RefreshToken != ""},
			ProviderAccessTokenExpiresAt: expiresAt,
		})
	}

	req, err := http.NewRequestWithContext(ctx, "GET", "https://gitlab.com/api/v4/projects?membership=true&owned=true&order_by=updated_at&sort=desc&per_page=100", nil)
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to create request")
	}
	req.Header.Set("Authorization", "Bearer "+freshToken.AccessToken)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to fetch repositories")
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, apperr.NewInternal(fmt.Errorf("gitlab api returned status %d", resp.StatusCode), "Failed to fetch repositories from GitLab")
	}

	var glRepos []dtos.GitLabRepo
	if err := json.NewDecoder(resp.Body).Decode(&glRepos); err != nil {
		return nil, apperr.NewInternal(err, "Failed to parse repositories")
	}

	result := make([]dtos.GitRepositoryResponse, 0, len(glRepos))
	for i := range glRepos {
		result = append(result, glRepos[i].ToResponse())
	}

	return result, nil
}

// FetchBitbucketRepos retrieves the latest 5 Bitbucket repositories for the connected user.
// It also handles automatic token refresh since Bitbucket tokens expire after ~2 hours.
func (s *OAuthService) FetchBitbucketRepos(ctx context.Context, currentUserId string) ([]dtos.GitRepositoryResponse, error) {
	var userID pgtype.UUID
	if err := userID.Scan(currentUserId); err != nil {
		return nil, apperr.NewBadRequest("Invalid user ID")
	}

	oauthConn, err := s.repo.GetUserOAuthConnectionByUserId(ctx, repository.GetUserOAuthConnectionByUserIdParams{
		UserId:   userID,
		Provider: "bitbucket",
	})
	if err != nil {
		return nil, apperr.NewNotFound("Bitbucket account is not connected")
	}

	// Bitbucket tokens expire after ~2 hours. Use oauth2.TokenSource to auto-refresh.
	oldToken := &oauth2.Token{
		AccessToken:  oauthConn.ProviderAccessToken,
		RefreshToken: oauthConn.ProviderRefreshToken.String,
		TokenType:    "Bearer",
	}
	if oauthConn.ProviderAccessTokenExpiresAt.Valid {
		oldToken.Expiry = oauthConn.ProviderAccessTokenExpiresAt.Time
	}

	tokenSource := s.bitbucketOauthConfig.TokenSource(ctx, oldToken)
	freshToken, err := tokenSource.Token()
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to refresh Bitbucket access token. Please reconnect your Bitbucket account.")
	}

	// If the token was refreshed, persist the new tokens in the database.
	if freshToken.AccessToken != oauthConn.ProviderAccessToken {
		var expiresAt pgtype.Timestamptz
		if !freshToken.Expiry.IsZero() {
			expiresAt = pgtype.Timestamptz{Time: freshToken.Expiry, Valid: true}
		}
		_, _ = s.repo.UpdateUserOAuthConnection(ctx, repository.UpdateUserOAuthConnectionParams{
			ID:                           oauthConn.ID,
			ProviderUsername:             oauthConn.ProviderUsername,
			ProviderAccessToken:          freshToken.AccessToken,
			ProviderRefreshToken:         pgtype.Text{String: freshToken.RefreshToken, Valid: freshToken.RefreshToken != ""},
			ProviderAccessTokenExpiresAt: expiresAt,
		})
	}

	accessToken := freshToken.AccessToken

	// Step 1: Fetch the user's workspaces
	// FIXED 1: Point to the new /user/workspaces endpoint
	workspacesURL := "https://api.bitbucket.org/2.0/user/workspaces?pagelen=1"
	log.Printf("[Bitbucket Debug] Workspaces Request URL: %s", workspacesURL)

	workspacesReq, err := http.NewRequestWithContext(ctx, "GET", workspacesURL, nil)
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to create workspaces request")
	}
	workspacesReq.Header.Set("Authorization", "Bearer "+accessToken)

	workspacesResp, err := http.DefaultClient.Do(workspacesReq)
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to fetch Bitbucket workspaces")
	}
	defer workspacesResp.Body.Close()

	workspacesBodyBytes, _ := io.ReadAll(workspacesResp.Body)
	log.Printf("[Bitbucket Debug] Workspaces Response Status: %d", workspacesResp.StatusCode)
	log.Printf("[Bitbucket Debug] Workspaces Response Body: %s", string(workspacesBodyBytes))

	if workspacesResp.StatusCode != http.StatusOK {
		return nil, apperr.NewInternal(fmt.Errorf("bitbucket workspaces api returned status %d, body: %s", workspacesResp.StatusCode, string(workspacesBodyBytes)), "Failed to fetch workspaces from Bitbucket")
	}

	var workspacesData dtos.BitbucketWorkspacesResponse
	if err := json.Unmarshal(workspacesBodyBytes, &workspacesData); err != nil {
		return nil, apperr.NewInternal(err, "Failed to parse Bitbucket workspaces")
	}

	if len(workspacesData.Values) == 0 {
		log.Printf("[Bitbucket Debug] No workspaces found in the response.")
		return []dtos.GitRepositoryResponse{}, nil
	}

	// FIXED 2: Access the slug through the newly nested Workspace object
	workspaceSlug := workspacesData.Values[0].Workspace.Slug

	// Step 2: Fetch repositories for the first workspace
	apiURL := fmt.Sprintf("https://api.bitbucket.org/2.0/repositories/%s?sort=-updated_on&pagelen=100", workspaceSlug)
	log.Printf("[Bitbucket Debug] Request URL: %s", apiURL)

	req, err := http.NewRequestWithContext(ctx, "GET", apiURL, nil)
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to create request")
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to fetch repositories")
	}
	defer resp.Body.Close()

	// Read the entire body for logging
	bodyBytes, readErr := io.ReadAll(resp.Body)
	if readErr != nil {
		return nil, apperr.NewInternal(readErr, "Failed to read response body")
	}

	if resp.StatusCode != http.StatusOK {
		log.Printf("[Bitbucket Debug] Response Status: %d", resp.StatusCode)
		log.Printf("[Bitbucket Debug] Response Body: %s", string(bodyBytes))
		return nil, apperr.NewInternal(fmt.Errorf("bitbucket api returned status %d, body: %s", resp.StatusCode, string(bodyBytes)), "Failed to fetch repositories from Bitbucket")
	}

	var bbResp dtos.BitbucketReposResponse
	if err := json.Unmarshal(bodyBytes, &bbResp); err != nil {
		return nil, apperr.NewInternal(err, "Failed to parse repositories")
	}

	result := make([]dtos.GitRepositoryResponse, 0, len(bbResp.Values))
	for i := range bbResp.Values {
		result = append(result, bbResp.Values[i].ToResponse())
	}

	return result, nil
}

// GetGitlabAuthURL generates the authorization URL for GitLab OAuth2 flow.
// It takes a state string to prevent CSRF attacks.
func (s *OAuthService) GetGitlabAuthURL(state string) string {
	return s.gitlabOauthConfig.AuthCodeURL(state)
}

// fetchGitlabUser retrieves the user's profile and primary email from GitLab
// using the provided OAuth2 access token.
func (s *OAuthService) fetchGitlabUser(ctx context.Context, accessToken string) (*dtos.GitlabUser, error) {
	// Create a new HTTP GET request to fetch the user's profile from GitLab's API.
	req, err := http.NewRequestWithContext(ctx, "GET", "https://gitlab.com/api/v4/user", nil)
	if err != nil {
		return nil, err
	}
	// Attach the OAuth2 access token as a Bearer token.
	req.Header.Set("Authorization", "Bearer "+accessToken)

	// Execute the HTTP request.
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("gitlab api returned status %d", resp.StatusCode)
	}

	// Parse the JSON data directly from the response body stream into the GitlabUser struct.
	var user dtos.GitlabUser
	if err := json.NewDecoder(resp.Body).Decode(&user); err != nil {
		return nil, err
	}

	// GitLab generally provides the email directly in the user payload if they've granted access.
	if user.Email == "" {
		return nil, fmt.Errorf("no verified email found in gitlab account")
	}

	return &user, nil
}

// ContinueWithGitlab handles the core logic for authenticating a user via GitLab.
// It exchanges the authorization code for an access token, fetches the user's profile,
// registers a new user or links to an existing one, stores OAuth credentials,
// and creates a new user session. Returns the generated session token.
func (s *OAuthService) ContinueWithGitlab(ctx context.Context, code string, userAgent string, clientIp string, currentUserId string) (string, error) {
	// Exchange the authorization code for an OAuth2 access token.
	token, err := s.gitlabOauthConfig.Exchange(ctx, code)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to exchange token")
	}

	// Fetch the user's profile from GitLab.
	gitlabUser, err := s.fetchGitlabUser(ctx, token.AccessToken)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to fetch user data")
	}

	// Normalize the email address.
	email := strings.ToLower(strings.TrimSpace(gitlabUser.Email))

	var userID pgtype.UUID

	if currentUserId != "" {
		err := userID.Scan(currentUserId)
		if err != nil {
			return "", apperr.NewBadRequest("Invalid user ID format.")
		}
	} else {
		// Check if user exists.
		existingUser, err := s.repo.GetUserByEmail(ctx, email)
		
		if err != nil {
			// Create a new user if they do not exist.
			newUser, err := s.repo.CreateUser(ctx, repository.CreateUserParams{
				Email:      email,
				FullName:   pgtype.Text{String: gitlabUser.Name, Valid: gitlabUser.Name != ""},
				AvatarUrl:  pgtype.Text{String: gitlabUser.AvatarURL, Valid: gitlabUser.AvatarURL != ""},
				IsVerified: true,
			})
			if err != nil {
				return "", apperr.NewInternal(err, "Failed to create user")
			}
			userID = newUser.ID
		} else {
			userID = existingUser.ID
		}
	}

	providerUserId := fmt.Sprintf("%d", gitlabUser.ID)
	oauthConn, err := s.repo.GetUserOAuthConnection(ctx, repository.GetUserOAuthConnectionParams{
		Provider:       "gitlab",
		ProviderUserId: providerUserId,
	})

	var expiresAt pgtype.Timestamptz
	if !token.Expiry.IsZero() {
		expiresAt = pgtype.Timestamptz{Time: token.Expiry, Valid: true}
	}

	if err != nil {
		_, err = s.repo.CreateUserOAuthConnection(ctx, repository.CreateUserOAuthConnectionParams{
			UserId:                       userID,
			Provider:                     "gitlab",
			ProviderUserId:               providerUserId,
			ProviderUsername:             gitlabUser.Username,
			ProviderAccessToken:          token.AccessToken,
			ProviderRefreshToken:         pgtype.Text{String: token.RefreshToken, Valid: token.RefreshToken != ""},
			ProviderAccessTokenExpiresAt: expiresAt,
		})
		if err != nil {
			return "", apperr.NewInternal(err, "Failed to link oauth connection")
		}
	} else {
		if currentUserId != "" {
			connUserIdBytes, _ := oauthConn.UserId.Value()
			userIdBytes, _ := userID.Value()
			if connUserIdBytes != userIdBytes {
				return "", apperr.NewBadRequest("This GitLab account is already linked to another user.")
			}
		}

		_, err = s.repo.UpdateUserOAuthConnection(ctx, repository.UpdateUserOAuthConnectionParams{
			ID:                           oauthConn.ID,
			ProviderUsername:             gitlabUser.Username,
			ProviderAccessToken:          token.AccessToken,
			ProviderRefreshToken:         pgtype.Text{String: token.RefreshToken, Valid: token.RefreshToken != ""},
			ProviderAccessTokenExpiresAt: expiresAt,
		})
		if err != nil {
			return "", apperr.NewInternal(err, "Failed to update oauth connection")
		}
	}

	refreshToken, err := jwt.GenerateRefreshToken(userID, s.Envs)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to generate refresh token")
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
		RefreshToken: utils.HashToken(refreshToken),
		UserAgent:    pgtype.Text{String: userAgent, Valid: userAgent != ""},
		ClientIp:     cIP,
		ExpiresAt:    pgtype.Timestamptz{Time: sessionExpiry, Valid: true},
	})

	if err != nil {
		return "", apperr.NewInternal(err, "Failed to create session")
	}

	sessionToken, err := jwt.GenerateSession(userID, email, token.AccessToken, refreshToken, s.Envs)
	if err != nil {
		log.Printf("ERROR: Failed to generate session tokens for user %s: %v\n", userID, err)
		return "", apperr.NewInternal(err, "Something went wrong. Please! Try agian.")
	}

	return sessionToken, nil
}

// GetBitbucketAuthURL generates the authorization URL for Bitbucket OAuth2 flow.
// It takes a state string to prevent CSRF attacks.
func (s *OAuthService) GetBitbucketAuthURL(state string) string {
	return s.bitbucketOauthConfig.AuthCodeURL(state)
}

// fetchBitbucketUser retrieves the user's profile and verified email from Bitbucket
// using the provided OAuth2 access token.
func (s *OAuthService) fetchBitbucketUser(ctx context.Context, accessToken string) (*dtos.BitbucketUser, error) {
	// Create a new HTTP GET request to fetch the user's profile from Bitbucket's API.
	req, err := http.NewRequestWithContext(ctx, "GET", "https://api.bitbucket.org/2.0/user", nil)
	if err != nil {
		return nil, err
	}
	// Attach the OAuth2 access token as a Bearer token.
	req.Header.Set("Authorization", "Bearer "+accessToken)

	// Execute the HTTP request.
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("bitbucket api returned status %d", resp.StatusCode)
	}

	// Parse the JSON data directly into the BitbucketUser struct.
	var user dtos.BitbucketUser
	if err := json.NewDecoder(resp.Body).Decode(&user); err != nil {
		return nil, err
	}

	// Bitbucket separates emails from the main profile, so we need a secondary fetch.
	reqEmail, err := http.NewRequestWithContext(ctx, "GET", "https://api.bitbucket.org/2.0/user/emails", nil)
	if err == nil {
		reqEmail.Header.Set("Authorization", "Bearer "+accessToken)
		respEmail, errEmail := http.DefaultClient.Do(reqEmail)
		if errEmail == nil {
			defer respEmail.Body.Close()
			if respEmail.StatusCode == http.StatusOK {
				var emailsResp dtos.BitbucketEmailsResponse
				if err := json.NewDecoder(respEmail.Body).Decode(&emailsResp); err == nil {
					for _, e := range emailsResp.Values {
						if e.IsPrimary && e.IsConfirmed {
							user.Email = e.Email
							break
						}
					}
				}
			}
		}
	}

	if user.Email == "" {
		return nil, fmt.Errorf("no verified email found in bitbucket account")
	}

	return &user, nil
}

// ContinueWithBitbucket handles the core logic for authenticating a user via Bitbucket.
// It exchanges the authorization code for an access token, fetches the user's profile,
// registers a new user or links to an existing one, stores OAuth credentials,
// and creates a new user session. Returns the generated session token.
func (s *OAuthService) ContinueWithBitbucket(ctx context.Context, code string, userAgent string, clientIp string, currentUserId string) (string, error) {
	// Exchange the authorization code for an OAuth2 access token.
	token, err := s.bitbucketOauthConfig.Exchange(ctx, code)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to exchange token")
	}

	// Fetch the user's profile from Bitbucket.
	bitbucketUser, err := s.fetchBitbucketUser(ctx, token.AccessToken)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to fetch user data")
	}

	// Normalize the email address.
	email := strings.ToLower(strings.TrimSpace(bitbucketUser.Email))

	var userID pgtype.UUID

	if currentUserId != "" {
		err := userID.Scan(currentUserId)
		if err != nil {
			return "", apperr.NewBadRequest("Invalid user ID format.")
		}
	} else {
		// Check if user exists.
		existingUser, err := s.repo.GetUserByEmail(ctx, email)
		
		if err != nil {
			// Create a new user if they do not exist.
			newUser, err := s.repo.CreateUser(ctx, repository.CreateUserParams{
				Email:      email,
				FullName:   pgtype.Text{String: bitbucketUser.DisplayName, Valid: bitbucketUser.DisplayName != ""},
				AvatarUrl:  pgtype.Text{String: bitbucketUser.Links.Avatar.Href, Valid: bitbucketUser.Links.Avatar.Href != ""},
				IsVerified: true,
			})
			if err != nil {
				return "", apperr.NewInternal(err, "Failed to create user")
			}
			userID = newUser.ID
		} else {
			userID = existingUser.ID
		}
	}

	providerUserId := strings.Trim(bitbucketUser.UUID, "{}")

	oauthConn, err := s.repo.GetUserOAuthConnection(ctx, repository.GetUserOAuthConnectionParams{
		Provider:       "bitbucket",
		ProviderUserId: providerUserId,
	})

	var expiresAt pgtype.Timestamptz
	if !token.Expiry.IsZero() {
		expiresAt = pgtype.Timestamptz{Time: token.Expiry, Valid: true}
	}

	if err != nil {
		_, err = s.repo.CreateUserOAuthConnection(ctx, repository.CreateUserOAuthConnectionParams{
			UserId:                       userID,
			Provider:                     "bitbucket",
			ProviderUserId:               providerUserId,
			ProviderUsername:             bitbucketUser.Username,
			ProviderAccessToken:          token.AccessToken,
			ProviderRefreshToken:         pgtype.Text{String: token.RefreshToken, Valid: token.RefreshToken != ""},
			ProviderAccessTokenExpiresAt: expiresAt,
		})
		if err != nil {
			return "", apperr.NewInternal(err, "Failed to link oauth connection")
		}
	} else {
		if currentUserId != "" {
			connUserIdBytes, _ := oauthConn.UserId.Value()
			userIdBytes, _ := userID.Value()
			if connUserIdBytes != userIdBytes {
				return "", apperr.NewBadRequest("This Bitbucket account is already linked to another user.")
			}
		}

		_, err = s.repo.UpdateUserOAuthConnection(ctx, repository.UpdateUserOAuthConnectionParams{
			ID:                           oauthConn.ID,
			ProviderUsername:             bitbucketUser.Username,
			ProviderAccessToken:          token.AccessToken,
			ProviderRefreshToken:         pgtype.Text{String: token.RefreshToken, Valid: token.RefreshToken != ""},
			ProviderAccessTokenExpiresAt: expiresAt,
		})
		if err != nil {
			return "", apperr.NewInternal(err, "Failed to update oauth connection")
		}
	}

	refreshToken, err := jwt.GenerateRefreshToken(userID, s.Envs)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to generate refresh token")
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
		RefreshToken: utils.HashToken(refreshToken),
		UserAgent:    pgtype.Text{String: userAgent, Valid: userAgent != ""},
		ClientIp:     cIP,
		ExpiresAt:    pgtype.Timestamptz{Time: sessionExpiry, Valid: true},
	})

	if err != nil {
		return "", apperr.NewInternal(err, "Failed to create session")
	}

	sessionToken, err := jwt.GenerateSession(userID, email, token.AccessToken, refreshToken, s.Envs)
	if err != nil {
		log.Printf("ERROR: Failed to generate session tokens for user %s: %v\n", userID, err)
		return "", apperr.NewInternal(err, "Something went wrong. Please! Try agian.")
	}

	return sessionToken, nil
}