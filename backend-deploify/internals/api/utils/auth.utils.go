package utils

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"math/rand/v2"
	"time"
)

// GenerateExpiryTime calculates a future timestamp.
func GenerateExpiryTime(minutes int) time.Time {
	return time.Now().Add(time.Duration(minutes) * time.Minute)
}

// GenerateToken creates a unique string of the given length.
func GenerateToken(length int) string {

	// Generate hash
	input := fmt.Sprintf("%d-%d-%d", 
		time.Now().UnixNano(), 
		rand.Uint64(), 
		rand.IntN(1000000))
	hash := sha256.Sum256([]byte(input))
	token := hex.EncodeToString(hash[:])

	// If `length` is shorter than the hash length
	if length <= len(token) {
		return token[:length]
	}

	// If `length` is longer than the hash length
	for len(token) < length {
		token += token
	}
	
	return token[:length]
}

// HashToken returns a hex-encoded SHA-256 hash of the given token.
// We store the hash in the database so a DB breach does not expose raw refresh tokens.
func HashToken(token string) string {
	h := sha256.Sum256([]byte(token))
	return hex.EncodeToString(h[:])
}

