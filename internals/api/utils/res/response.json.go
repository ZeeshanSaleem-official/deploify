package res

import (
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"

	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
)

type Res struct {
	Message string `json:"message"`
	Data    any    `json:"data"`
}

type Err struct {
	Error string `json:"error"`
}

// JSON writes a structured JSON success response
func JSON(w http.ResponseWriter, message string, status int, data any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)

	res := Res{
		Message: message,
		Data:    data,
	}

	json.NewEncoder(w).Encode(res)
}

// Error writes a structured JSON error response.
func Error(w http.ResponseWriter, message string, status int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)

	errRes := Err{Error: message}
	json.NewEncoder(w).Encode(errRes)
}

// HandleAPIError unwraps custom API errors, 
// handles logging errors, 
// and sends a safe JSON response to the client.
func HandleAPIError(w http.ResponseWriter, err error) {
	var apiErr *apperr.APIError

	if errors.As(err, &apiErr) {
		if apiErr.Internal != nil {
			slog.Error("Internal API Failure", 
				"status", apiErr.StatusCode, 
				"client_msg", apiErr.ClientMsg, 
				"internal_error", apiErr.Internal,
			)
		} else if apiErr.StatusCode >= 500 {
			slog.Error("Server Error", "status", apiErr.StatusCode, "client_msg", apiErr.ClientMsg)
		} else {
			slog.Warn("Client Request Failed", "status", apiErr.StatusCode, "client_msg", apiErr.ClientMsg)
		}

		Error(w, apiErr.ClientMsg, apiErr.StatusCode)
		return
	}

	slog.Error("Unexpected Server Error", "status", http.StatusInternalServerError, "error", err)
	Error(w, "An unexpected server error occurred", http.StatusInternalServerError)
}