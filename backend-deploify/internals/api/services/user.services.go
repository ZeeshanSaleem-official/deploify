package services

import (
	"context"
	"encoding/json"
	"errors"
	"io"

	"github.com/ixismail/backend-deploify/internals/api/dtos"
	"github.com/ixismail/backend-deploify/internals/api/utils"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/bcrypt"
	"github.com/ixismail/backend-deploify/internals/api/utils/cloudinary"
	"github.com/ixismail/backend-deploify/internals/config"
	"github.com/ixismail/backend-deploify/internals/database/repository"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

// UserService encapsulates the business logic for
// user authentication via Email and Password.
type UserService struct {
	repo       *repository.Queries
	cloudinary *config.CloudinaryConfig
}

// NewUserService creates a new instance of UserService.
func NewUserService(repo *repository.Queries, cloudinaryCfg *config.CloudinaryConfig) *UserService {
	return &UserService{
		repo:       repo,
		cloudinary: cloudinaryCfg,
	}
}


func (s *UserService) GetUserById(ctx context.Context, id string) (dtos.UserResponse, error) {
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

// GetUserDashboardData retrieves the aggregated dashboard data for the user.
func (s *UserService) GetUserDashboardData(ctx context.Context, id string) (interface{}, error) {
	var pgId pgtype.UUID
	err := pgId.Scan(id)
	if err != nil {
		return nil, apperr.NewBadRequest("Invalid user ID format.")
	}

	dataBytes, err := s.repo.GetUserDashboardData(ctx, pgId)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, apperr.NewNotFound("User not found.")
		}
		return nil, apperr.NewInternal(err, "Failed to retrieve dashboard data.")
	}

	return json.RawMessage(dataBytes), nil
}

// UpdateUserFullName updates the user's full name.
func (s *UserService) UpdateUserFullName(ctx context.Context, id string, newFullName string) (dtos.UserResponse, error) {
	var pgId pgtype.UUID
	err := pgId.Scan(id)
	if err != nil {
		return dtos.UserResponse{}, apperr.NewBadRequest("Invalid user ID format.")
	}

	var fullName pgtype.Text
	_ = fullName.Scan(newFullName)

	user, err := s.repo.UpdateUserFullName(ctx, repository.UpdateUserFullNameParams{
		ID:       pgId,
		FullName: fullName,
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return dtos.UserResponse{}, apperr.NewNotFound("User not found.")
		}
		return dtos.UserResponse{}, apperr.NewInternal(err, "Failed to update full name.")
	}

	return dtos.UserResponse{
		ID:         user.ID,
		FullName:   user.FullName.String,
		Email:      user.Email,
		IsVerified: true,
		AvatarUrl:  user.AvatarUrl,
	}, nil
}

// DeleteUser deletes a user and all of their cascaded data.
func (s *UserService) DeleteUser(ctx context.Context, id string) error {
	var pgId pgtype.UUID
	err := pgId.Scan(id)
	if err != nil {
		return apperr.NewBadRequest("Invalid user ID format.")
	}

	err = s.repo.DeleteUser(ctx, pgId)
	if err != nil {
		return apperr.NewInternal(err, "Failed to delete user.")
	}
	return nil
}

// UpdateUserPassword updates the user's password.
func (s *UserService) UpdateUserPassword(ctx context.Context, id string, req dtos.UpdatePasswordRequest) error {
	var pgId pgtype.UUID
	if err := pgId.Scan(id); err != nil {
		return apperr.NewBadRequest("Invalid user ID format.")
	}

	// Get current password hash
	currentHash, err := s.repo.GetUserPasswordHashById(ctx, pgId)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return apperr.NewNotFound("User not found.")
		}
		return apperr.NewInternal(err, "Failed to retrieve user information.")
	}

	// If the user has a password (not just OAuth), verify the current password
	if currentHash.Valid {
		if req.CurrentPassword == "" {
			return apperr.NewBadRequest("Current password is required.")
		}
		if err := bcrypt.CompareHashAndPassword(currentHash.String, req.CurrentPassword); err != nil {
			return apperr.NewUnauthorized("Incorrect current password.")
		}
	}

	// Hash New Password
	hashedPassword, err := bcrypt.HashPassword(req.NewPassword)
	if err != nil {
		return apperr.NewInternal(err, "Failed to secure new password. Please try again.")
	}

	// Update User Password and Delete all Sessions
	_, err = s.repo.UpdateUserPassword(ctx, repository.UpdateUserPasswordParams{
		ID:           pgId,
		PasswordHash: pgtype.Text{String: hashedPassword, Valid: true},
	})
	if err != nil {
		return apperr.NewInternal(err, "Failed to update password. Please try again later.")
	}

	return nil
}

// UpdateUserAvatar uploads the avatar image to Cloudinary and persists the URL.
func (s *UserService) UpdateUserAvatar(ctx context.Context, id string, file io.Reader, mime string) (dtos.UserResponse, error) {
	var pgId pgtype.UUID
	if err := pgId.Scan(id); err != nil {
		return dtos.UserResponse{}, apperr.NewBadRequest("Invalid user ID format.")
	}

	// Validate MIME type
	if !cloudinary.IsAllowedMIME(mime) {
		return dtos.UserResponse{}, apperr.NewBadRequest("Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.")
	}

	// Upload to Cloudinary
	result, err := cloudinary.UploadAvatar(ctx, s.cloudinary, file, id)
	if err != nil {
		return dtos.UserResponse{}, apperr.NewInternal(err, "Failed to upload avatar. Please try again.")
	}

	// Persist the secure URL in the database
	user, err := s.repo.UpdateUserAvatarUrl(ctx, repository.UpdateUserAvatarUrlParams{
		ID:        pgId,
		AvatarUrl: pgtype.Text{String: result.SecureURL, Valid: true},
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return dtos.UserResponse{}, apperr.NewNotFound("User not found.")
		}
		return dtos.UserResponse{}, apperr.NewInternal(err, "Failed to update avatar URL.")
	}

	return dtos.UserResponse{
		ID:        user.ID,
		FullName:  user.FullName.String,
		Email:     user.Email,
		AvatarUrl: user.AvatarUrl,
	}, nil
}

// DeleteUserOAuthConnection removes a specific OAuth connection for a user
func (s *UserService) DeleteUserOAuthConnection(ctx context.Context, id string, provider string) error {
	var pgId pgtype.UUID
	if err := pgId.Scan(id); err != nil {
		return apperr.NewBadRequest("Invalid user ID format.")
	}

	err := s.repo.DeleteUserOAuthConnection(ctx, repository.DeleteUserOAuthConnectionParams{
		UserId:   pgId,
		Provider: provider,
	})
	
	if err != nil {
		return apperr.NewInternal(err, "Failed to delete OAuth connection.")
	}
	return nil
}

// CreateFeedback creates a new feedback entry for the user.
func (s *UserService) CreateFeedback(ctx context.Context, userId string, req dtos.CreateFeedbackRequest) error {
	var pgId pgtype.UUID
	if err := pgId.Scan(userId); err != nil {
		return apperr.NewBadRequest("Invalid user ID format.")
	}

	_, err := s.repo.CreateFeedback(ctx, repository.CreateFeedbackParams{
		UserId:       pgId,
		Topic:        req.Topic,
		FeedbackText: req.FeedbackText,
		Emoji:        req.Emoji,
	})
	if err != nil {
		return apperr.NewInternal(err, "Failed to submit feedback.")
	}

	return nil
}

// GetUserSessions gets all sessions for a user.
func (s *UserService) GetUserSessions(ctx context.Context, userId string, currentRefreshToken string) ([]dtos.SessionResponse, error) {
	var pgId pgtype.UUID
	if err := pgId.Scan(userId); err != nil {
		return nil, apperr.NewBadRequest("Invalid user ID format.")
	}

	sessions, err := s.repo.GetUserSessions(ctx, pgId)
	if err != nil {
		return nil, apperr.NewInternal(err, "Failed to retrieve sessions.")
	}

	var res []dtos.SessionResponse
	currentHash := utils.HashToken(currentRefreshToken)
	for _, session := range sessions {
		
		clientIp := ""
		if session.ClientIp != nil {
			clientIp = session.ClientIp.String()
		}

		res = append(res, dtos.SessionResponse{
			ID:        session.ID.String(),
			UserAgent: session.UserAgent.String,
			ClientIp:  clientIp,
			ExpiresAt: session.ExpiresAt.Time,
			CreatedAt: session.CreatedAt.Time,
			IsCurrent: session.RefreshToken == currentHash,
		})
	}

	return res, nil
}

// DeleteUserSession deletes a specific session.
func (s *UserService) DeleteUserSession(ctx context.Context, userId string, sessionId string) error {
	var pgUserId pgtype.UUID
	if err := pgUserId.Scan(userId); err != nil {
		return apperr.NewBadRequest("Invalid user ID format.")
	}
	var pgSessionId pgtype.UUID
	if err := pgSessionId.Scan(sessionId); err != nil {
		return apperr.NewBadRequest("Invalid session ID format.")
	}

	err := s.repo.DeleteUserSessionById(ctx, repository.DeleteUserSessionByIdParams{
		ID:     pgSessionId,
		UserId: pgUserId,
	})
	if err != nil {
		return apperr.NewInternal(err, "Failed to delete session.")
	}

	return nil
}

// DeleteAllOtherUserSessions deletes all other sessions.
func (s *UserService) DeleteAllOtherUserSessions(ctx context.Context, userId string, currentRefreshToken string) error {
	var pgUserId pgtype.UUID
	if err := pgUserId.Scan(userId); err != nil {
		return apperr.NewBadRequest("Invalid user ID format.")
	}

	currentHash := utils.HashToken(currentRefreshToken)
	currentSession, err := s.repo.GetSessionByToken(ctx, currentHash)
	if err != nil {
		return apperr.NewInternal(err, "Failed to identify current session.")
	}

	err = s.repo.DeleteAllOtherUserSessions(ctx, repository.DeleteAllOtherUserSessionsParams{
		UserId: pgUserId,
		ID:     currentSession.SessionId,
	})
	if err != nil {
		return apperr.NewInternal(err, "Failed to delete other sessions.")
	}

	return nil
}
