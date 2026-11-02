package dtos

import "github.com/jackc/pgx/v5/pgtype"

type RegisterRequest struct {
	FullName        string `json:"fullName" label:"Full name" validate:"required,min=3,max=100"`
	Email           string `json:"email" label:"Email" validate:"required,email"`
	Password        string `json:"password" label:"Password" validate:"required,min=8,max=64"`
	ConfirmPassword string `json:"confirmPassword" label:"Confirm password" validate:"required,min=8,max=64,eqfield=Password"`
}

type RegisterResponse struct {
	ID         pgtype.UUID `json:"id"`
}