package worker

import (
	"context"
	"encoding/json"
	"fmt"
	"log"

	"github.com/hibiken/asynq"
	"github.com/ixismail/backend-deploify/internals/mailer"
)

const TaskSendEmailID = "task:email:send" // unique ID for this specific background job

// EmailTaskPayload is the data we save as JSON inside Redis
type EmailTaskPayload struct {
	To      string `json:"to"`
	Subject string `json:"subject"`
	Body    string `json:"body"`
}

// EnqueueSendEmailTask takes the email data,
// Turns it into JSON,
// Creates a new asynq task
// And enqueues it in Redis.
func (p *Producer) EnqueueSendEmailTask(ctx context.Context, payload mailer.EmailPayload) error {

	jsonPayload, err := json.Marshal(EmailTaskPayload{
		To:      payload.To,
		Subject: payload.Subject,
		Body:    payload.Body,
	})
	if err != nil {
		return fmt.Errorf("failed to marshal email task: %w", err)
	}

	// Create the task and tell Redis to retry up to 5 times if it fails
	task := asynq.NewTask(TaskSendEmailID, jsonPayload, asynq.MaxRetry(5))

	// Push it to Redis
	info, err := p.client.EnqueueContext(ctx, task)
	if err != nil {
		return fmt.Errorf("failed to enqueue email task: %w", err)
	}

	log.Printf("Successfully enqueued email task for %s (Task ID: %s)", payload.To, info.ID)
	return nil
}

// HandleSendEmailTask is triggered automatically by Asynq whenever a new task hits Redis.
// It Pull the JSON out of Redis
// Calls `send` to actually deliver the email!
func (c *Consumer) HandleSendEmailTask(ctx context.Context, task *asynq.Task) error {

	var payload EmailTaskPayload
	if err := json.Unmarshal(task.Payload(), &payload); err != nil {
		return fmt.Errorf("json unmarshal failed: %v: %w", err, asynq.SkipRetry)
	}

	err := c.mailer.Send(ctx, mailer.EmailPayload{
		To:      payload.To,
		Subject: payload.Subject,
		Body:    payload.Body,
	})
	if err != nil {
		return fmt.Errorf("failed to send email: %w", err)
	}

	log.Printf("Successfully sent email to %s", payload.To)
	return nil
}
