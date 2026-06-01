package analyzer

import (
	"os"
	"path/filepath"
	"strings"
)

func detectPHPService(dir string, relPath string) *DetectedService {
	svc := &DetectedService{
		RootDirectory:  relPath,
		Runtime:        "php",
		RuntimeVersion: "8.2",
		ServiceType:    "web_server",
		Port:           8000,
		InstallCommand: "composer install --no-dev --optimize-autoloader",
	}

	composerData, _ := os.ReadFile(filepath.Join(dir, "composer.json"))
	composerContent := strings.ToLower(string(composerData))

	if strings.Contains(composerContent, "laravel/framework") {
		svc.Framework = "laravel"
		svc.BuildCommand = "php artisan config:cache && php artisan route:cache && php artisan view:cache"
		svc.StartCommand = "php artisan serve --host=0.0.0.0 --port=8000"
	} else {
		svc.Framework = "php"
		svc.StartCommand = "php -S 0.0.0.0:8000"
	}

	return svc
}