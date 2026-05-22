package dtos

import "github.com/jackc/pgx/v5/pgtype"

type LoginRequest struct {
	Email    string `json:"email" label:"Email" validate:"required,email"`
	Password string `json:"password" label:"Password" validate:"required,min=8,max=64"`
}

type LoginResponse struct {
	AccessToken string       `json:"accessToken"`
	User        UserResponse `json:"user"`
}

type UserResponse struct {
	ID          pgtype.UUID `json:"id"`
	FullName    string      `json:"fullName"`
	Email       string      `json:"email"`
	IsVerified  bool        `json:"isVerified"`
	AvatarUrl   pgtype.Text `json:"avatarUrl"`
}