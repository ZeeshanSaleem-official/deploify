package mailer

import (
	"context"
)

// EmailPayload represents the data needed to send a single email.
// It is intentionally generic so it can work with any provider. (Resend, AWS, ...)
type EmailPayload struct {
	To      string
	Subject string
	Body    string
}

// Mailer is the interface (contract) that any email provider must fulfill.
type Mailer interface {
	// Send executes the email delivery.
	// We pass context.Context to enforce timeouts and prevent Goroutine leaks.
	Send(ctx context.Context, payload EmailPayload) error
}
