package apperr

import "fmt"

// APIError is a custom error that holds web-specific metadata
type APIError struct {
	StatusCode int    // The HTTP status code (e.g., 400, 500)
	ClientMsg  string // The safe message to send to the frontend
	Internal   error  // The actual raw error (for backend logs)
}

// Error makes APIError satisfy the standard Go error interface
func (e *APIError) Error() string {
	if e.Internal != nil {
		return fmt.Sprintf("%s: %v", e.ClientMsg, e.Internal)
	}
	return e.ClientMsg
}

// Helper functions to quickly generate common errors in services
func NewBadRequest(clientMsg string) *APIError {
	return &APIError{StatusCode: 400, ClientMsg: clientMsg}
}

func NewInternal(internalErr error, clientMsg string) *APIError {
	return &APIError{StatusCode: 500, ClientMsg: clientMsg, Internal: internalErr}
}

func NewConflict(clientMsg string) *APIError {
	return &APIError{StatusCode: 409, ClientMsg: clientMsg}
}

func NewNotFound(clientMsg string) *APIError {
	return &APIError{StatusCode: 404, ClientMsg: clientMsg}
}

func NewUnauthorized(clientMsg string) *APIError {
	return &APIError{StatusCode: 401, ClientMsg: clientMsg}
}

func NewForbidden(clientMsg string) *APIError {
	return &APIError{StatusCode: 403, ClientMsg: clientMsg}
}