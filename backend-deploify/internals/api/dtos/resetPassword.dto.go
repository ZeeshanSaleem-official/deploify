package dtos

type ResetPasswordRequest struct {
	Token              string `json:"token" label:"Token" validate:"required"`
	NewPassword        string `json:"newPassword" label:"New Password" validate:"required,min=8,max=64"`
	ConfirmNewPassword string `json:"confirmNewPassword" label:"Confirm New Password" validate:"required,min=8,max=64,eqfield=NewPassword"`
}