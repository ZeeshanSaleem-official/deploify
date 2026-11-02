package config

import "github.com/ixismail/backend-deploify/internals/config/env"

// CloudinaryConfig holds the credentials required for Cloudinary API interactions.
type CloudinaryConfig struct {
	CloudName string
	APIKey    string
	APISecret string
}

func NewCloudinaryConfig(e *env.Config) *CloudinaryConfig {
	return &CloudinaryConfig{
		CloudName: e.CloudinaryCloudName,
		APIKey:    e.CloudinaryAPIKey,
		APISecret: e.CloudinaryAPISecret,
	}
}
