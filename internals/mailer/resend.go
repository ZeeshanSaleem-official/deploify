package mailer

import (
	"context"
	"fmt"

	"github.com/resend/resend-go/v2"
)

// ResendMailer implements the Mailer interface (DuckTyping) using the Resend API.
type ResendMailer struct {
	client *resend.Client

	// We store the sender email here so handlers don't have to worry about it.
	sender string
}

// NewResendMailer is the constructor function (Factory Pattern).
// It initializes the Resend client exactly once.
func NewResendMailer(apiKey string, senderEmail string) *ResendMailer {
	client := resend.NewClient(apiKey)
	return &ResendMailer{
		client: client,
		sender: senderEmail,
	}
}

// Send fulfills the Mailer interface contract.
// It wraps the blocking Resend SDK call in a Goroutine and a select statement
// to ensure the network request respects the context timeout.
func (r *ResendMailer) Send(ctx context.Context, payload EmailPayload) error {

	// Create a buffered channel of size 1 to prevent Goroutine leaks
	errChan := make(chan error, 1)

	// Send the actual network request to resend in a background worker
	go func() {
		_, err := r.client.Emails.Send(&resend.SendEmailRequest{
			From:    r.sender,
			To:      []string{payload.To},
			Subject: payload.Subject,
			Html:    payload.Body,
		})
		errChan <- err
	}()

	// Select wait for either the timer or the worker to finish
	select {
	case <-ctx.Done():
		// The timeout was reached (e.g., Resend's API is unresponsive)
		// We abandon the request to keep the server unblocked.
		return fmt.Errorf("email sending aborted: %w", ctx.Err())

	case err := <-errChan:
		// The Resend API responded before the timeout
		if err != nil {
			return fmt.Errorf("resend API error: %w", err)
		}
		return nil
	}
}
