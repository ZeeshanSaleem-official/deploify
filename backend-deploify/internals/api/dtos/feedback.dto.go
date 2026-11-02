package dtos

type CreateFeedbackRequest struct {
	Topic        string `json:"topic" validate:"required"`
	FeedbackText string `json:"feedbackText" validate:"required"`
	Emoji        string `json:"emoji" validate:"required"`
}
