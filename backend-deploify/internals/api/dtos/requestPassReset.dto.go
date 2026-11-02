package dtos

type RequestPassResetRequest struct {
	Email string `json:"email" label:"Email" validate:"required,email"`
}
