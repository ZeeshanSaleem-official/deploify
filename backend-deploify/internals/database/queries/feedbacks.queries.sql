-- name: CreateFeedback :one
INSERT INTO "feedbacks" (
    "userId",
    "topic",
    "feedbackText",
    "emoji"
) VALUES (
    $1, $2, $3, $4
) RETURNING *;
