package cloudinary

import (
	"bytes"
	"context"
	"crypto/sha1"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/ixismail/backend-deploify/internals/config"
)

const (
	uploadEndpoint = "https://api.cloudinary.com/v1_1/%s/image/upload"

	// MaxFileSize is the maximum allowed file size for avatar uploads (5MB).
	MaxFileSize = 5 << 20

	// AllowedTypes lists the MIME types permitted for avatar uploads.
	allowedTypes = "image/jpeg,image/png,image/webp,image/gif"
)

// UploadResult represents the relevant fields from a Cloudinary upload response.
type UploadResult struct {
	SecureURL string `json:"secure_url"`
	PublicID  string `json:"public_id"`
	Width     int    `json:"width"`
	Height    int    `json:"height"`
	Format    string `json:"format"`
	Bytes     int    `json:"bytes"`
}

// cloudinaryError represents the error response from the Cloudinary API.
type cloudinaryError struct {
	Error struct {
		Message string `json:"message"`
	} `json:"error"`
}

// UploadAvatar uploads an image file to Cloudinary under the "deploify/avatars" folder.
// It applies automatic quality/format optimizations and resizes to a 400x400 avatar crop.
// The userID is used as the public_id so re-uploads overwrite the previous avatar.
func UploadAvatar(ctx context.Context, cfg *config.CloudinaryConfig, file io.Reader, userID string) (*UploadResult, error) {
	if cfg == nil || cfg.CloudName == "" || cfg.APIKey == "" || cfg.APISecret == "" {
		return nil, fmt.Errorf("cloudinary is not configured")
	}

	timestamp := strconv.FormatInt(time.Now().Unix(), 10)
	publicID := fmt.Sprintf("deploify/avatars/%s", userID)

	// Build the parameters that need to be signed (alphabetical order required).
	params := map[string]string{
		"folder":         "deploify/avatars",
		"overwrite":      "true",
		"public_id":      publicID,
		"timestamp":      timestamp,
		"transformation": "c_fill,g_face,h_400,w_400,q_auto,f_auto",
	}

	signature := generateSignature(params, cfg.APISecret)

	// Build multipart form body
	var body bytes.Buffer
	writer := multipart.NewWriter(&body)

	// Add all params as form fields
	for key, val := range params {
		if err := writer.WriteField(key, val); err != nil {
			return nil, fmt.Errorf("cloudinary: failed to write field %s: %w", key, err)
		}
	}

	// Add authentication fields (not signed)
	_ = writer.WriteField("api_key", cfg.APIKey)
	_ = writer.WriteField("signature", signature)

	// Add the file
	part, err := writer.CreateFormFile("file", "avatar")
	if err != nil {
		return nil, fmt.Errorf("cloudinary: failed to create form file: %w", err)
	}

	if _, err := io.Copy(part, file); err != nil {
		return nil, fmt.Errorf("cloudinary: failed to copy file data: %w", err)
	}

	if err := writer.Close(); err != nil {
		return nil, fmt.Errorf("cloudinary: failed to close multipart writer: %w", err)
	}

	// Build and send request
	endpoint := fmt.Sprintf(uploadEndpoint, cfg.CloudName)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint, &body)
	if err != nil {
		return nil, fmt.Errorf("cloudinary: failed to create request: %w", err)
	}
	req.Header.Set("Content-Type", writer.FormDataContentType())

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("cloudinary: upload request failed: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		var cErr cloudinaryError
		if err := json.NewDecoder(resp.Body).Decode(&cErr); err == nil && cErr.Error.Message != "" {
			return nil, fmt.Errorf("cloudinary: upload failed (%d): %s", resp.StatusCode, cErr.Error.Message)
		}
		return nil, fmt.Errorf("cloudinary: upload failed with status %d", resp.StatusCode)
	}

	var result UploadResult
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, fmt.Errorf("cloudinary: failed to decode response: %w", err)
	}

	return &result, nil
}

// IsAllowedMIME checks whether the given MIME type is permitted for avatar uploads.
func IsAllowedMIME(mime string) bool {
	for _, allowed := range strings.Split(allowedTypes, ",") {
		if strings.EqualFold(mime, allowed) {
			return true
		}
	}
	return false
}

// generateSignature creates a Cloudinary API signature from the given parameters.
// Parameters must be sorted alphabetically and joined as key=value pairs separated by '&',
// with the API secret appended before hashing with SHA-1.
func generateSignature(params map[string]string, apiSecret string) string {
	keys := make([]string, 0, len(params))
	for k := range params {
		keys = append(keys, k)
	}
	sort.Strings(keys)

	var pairs []string
	for _, k := range keys {
		pairs = append(pairs, fmt.Sprintf("%s=%s", k, params[k]))
	}

	payload := strings.Join(pairs, "&") + apiSecret
	hash := sha1.Sum([]byte(payload))
	return hex.EncodeToString(hash[:])
}
