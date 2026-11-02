package dtos

type UpdateFullNameRequest struct {
	FullName string `json:"fullName" label:"Full name" validate:"required,min=3,max=100"`
}

type UpdatePasswordRequest struct {
	CurrentPassword string `json:"currentPassword" label:"Current password"`
	NewPassword     string `json:"newPassword" label:"New password" validate:"required,min=8,max=64"`
	ConfirmPassword string `json:"confirmPassword" label:"Confirm password" validate:"required,min=8,max=64,eqfield=NewPassword"`
}

