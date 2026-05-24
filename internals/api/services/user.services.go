package services

import (
	"context"
	"errors"

	"github.com/ixismail/backend-deploify/internals/api/dtos"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/database/repository"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

// UserService encapsulates the business logic for
// user authentication via Email and Password.
type UserService struct {
	repo                 *repository.Queries
}

// NewUserService creates a new instance of UserService.
func NewUserService(repo *repository.Queries) *UserService {
	return &UserService{
		repo:                 repo,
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