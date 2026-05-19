package services

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/netip"
	"strings"

	"github.com/ixismail/backend-deploify/internals/api/utils"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/config"
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/ixismail/backend-deploify/internals/database/repository"
	"github.com/ixismail/backend-deploify/internals/worker"
	"github.com/jackc/pgx/v5/pgtype"
	"golang.org/x/oauth2"
)

type AuthService struct {
	repo                 *repository.Queries
	taskProducer         *worker.Producer
	Envs                 *env.Config
	githubOauthConfig    *oauth2.Config
	gitlabOauthConfig    *oauth2.Config
	bitbucketOauthConfig *oauth2.Config
}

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

func (s *AuthService) GetGithubAuthURL(state string) string {
	return s.githubOauthConfig.AuthCodeURL(state)
}

type GithubUser struct {
	Login     string `json:"login"`
	ID        int64  `json:"id"`
	AvatarURL string `json:"avatar_url"`
	Name      string `json:"name"`
	Email     string `json:"email"`
}

func (s *AuthService) fetchGithubUser(ctx context.Context, accessToken string) (*GithubUser, error) {
	req, err := http.NewRequestWithContext(ctx, "GET", "https://api.github.com/user", nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("github api returned status %d", resp.StatusCode)
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	var user GithubUser
	if err := json.Unmarshal(body, &user); err != nil {
		return nil, err
	}

	if user.Email == "" {
		reqEmail, _ := http.NewRequestWithContext(ctx, "GET", "https://api.github.com/user/emails", nil)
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
				for _, e := range emails {
					if e.Primary && e.Verified {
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

func (s *AuthService) ContinueWithGithub(ctx context.Context, code string, userAgent string, clientIp string) (string, error) {
	token, err := s.githubOauthConfig.Exchange(ctx, code)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to exchange token")
	}

	githubUser, err := s.fetchGithubUser(ctx, token.AccessToken)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to fetch user data")
	}

	email := strings.ToLower(strings.TrimSpace(githubUser.Email))
	
	existingUser, err := s.repo.GetUserByEmail(ctx, email)
	var userID pgtype.UUID
	
	if err != nil {
		newUser, err := s.repo.CreateUser(ctx, repository.CreateUserParams{
			Email:      email,
			FullName:   pgtype.Text{String: githubUser.Name, Valid: githubUser.Name != ""},
			AvatarUrl:  pgtype.Text{String: githubUser.AvatarURL, Valid: githubUser.AvatarURL != ""},
			IsVerified: true,
		})
		if err != nil {
			return "", apperr.NewInternal(err, "Failed to create user")
		}
		userID = newUser.ID
	} else {
		userID = existingUser.ID
	}

	providerUserId := fmt.Sprintf("%d", githubUser.ID)
	oauthConn, err := s.repo.GetUserOAuthConnection(ctx, repository.GetUserOAuthConnectionParams{
		Provider:       "github",
		ProviderUserId: providerUserId,
	})

	var expiresAt pgtype.Timestamptz
	if !token.Expiry.IsZero() {
		expiresAt = pgtype.Timestamptz{Time: token.Expiry, Valid: true}
	}

	if err != nil {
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

func (s *AuthService) GetGitlabAuthURL(state string) string {
	return s.gitlabOauthConfig.AuthCodeURL(state)
}

type GitlabUser struct {
	ID        int    `json:"id"`
	Username  string `json:"username"`
	Name      string `json:"name"`
	AvatarURL string `json:"avatar_url"`
	Email     string `json:"email"`
}

func (s *AuthService) fetchGitlabUser(ctx context.Context, accessToken string) (*GitlabUser, error) {
	req, err := http.NewRequestWithContext(ctx, "GET", "https://gitlab.com/api/v4/user", nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("gitlab api returned status %d", resp.StatusCode)
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	var user GitlabUser
	if err := json.Unmarshal(body, &user); err != nil {
		return nil, err
	}

	if user.Email == "" {
		return nil, fmt.Errorf("no verified email found in gitlab account")
	}

	return &user, nil
}

func (s *AuthService) ContinueWithGitlab(ctx context.Context, code string, userAgent string, clientIp string) (string, error) {
	token, err := s.gitlabOauthConfig.Exchange(ctx, code)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to exchange token")
	}

	gitlabUser, err := s.fetchGitlabUser(ctx, token.AccessToken)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to fetch user data")
	}

	email := strings.ToLower(strings.TrimSpace(gitlabUser.Email))
	
	existingUser, err := s.repo.GetUserByEmail(ctx, email)
	var userID pgtype.UUID
	
	if err != nil {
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

func (s *AuthService) GetBitbucketAuthURL(state string) string {
	return s.bitbucketOauthConfig.AuthCodeURL(state)
}

type BitbucketUser struct {
	UUID        string `json:"uuid"`
	Username    string `json:"username"`
	DisplayName string `json:"display_name"`
	Links       struct {
		Avatar struct {
			Href string `json:"href"`
		} `json:"avatar"`
	} `json:"links"`
	Email string 
}

func (s *AuthService) fetchBitbucketUser(ctx context.Context, accessToken string) (*BitbucketUser, error) {
	req, err := http.NewRequestWithContext(ctx, "GET", "https://api.bitbucket.org/2.0/user", nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("bitbucket api returned status %d", resp.StatusCode)
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	var user BitbucketUser
	if err := json.Unmarshal(body, &user); err != nil {
		return nil, err
	}

	reqEmail, err := http.NewRequestWithContext(ctx, "GET", "https://api.bitbucket.org/2.0/user/emails", nil)
	if err == nil {
		reqEmail.Header.Set("Authorization", "Bearer "+accessToken)
		respEmail, errEmail := http.DefaultClient.Do(reqEmail)
		if errEmail == nil {
			defer respEmail.Body.Close()
			if respEmail.StatusCode == http.StatusOK {
				var emailsResp struct {
					Values []struct {
						Email       string `json:"email"`
						IsPrimary   bool   `json:"is_primary"`
						IsConfirmed bool   `json:"is_confirmed"`
					} `json:"values"`
				}
				bodyEmail, _ := io.ReadAll(respEmail.Body)
				json.Unmarshal(bodyEmail, &emailsResp)
				for _, e := range emailsResp.Values {
					if e.IsPrimary && e.IsConfirmed {
						user.Email = e.Email
						break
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

func (s *AuthService) ContinueWithBitbucket(ctx context.Context, code string, userAgent string, clientIp string) (string, error) {
	token, err := s.bitbucketOauthConfig.Exchange(ctx, code)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to exchange token")
	}

	bitbucketUser, err := s.fetchBitbucketUser(ctx, token.AccessToken)
	if err != nil {
		return "", apperr.NewInternal(err, "Failed to fetch user data")
	}

	email := strings.ToLower(strings.TrimSpace(bitbucketUser.Email))
	
	existingUser, err := s.repo.GetUserByEmail(ctx, email)
	var userID pgtype.UUID
	
	if err != nil {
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