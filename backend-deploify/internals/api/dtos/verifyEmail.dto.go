package dtos

type VerifyEmailRequest struct {
	Token string `json:"token" label:"Token" validate:"required"`
}
