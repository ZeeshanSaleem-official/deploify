package analyzer

import (
	"os"
	"path/filepath"
	"strings"
)

func detectRubyService(dir string, relPath string) *DetectedService {
	svc := &DetectedService{
		RootDirectory:  relPath,
		Runtime:        "ruby",
		RuntimeVersion: "3.2",
		ServiceType:    "web_server",
		Port:           3000,
		InstallCommand: "bundle install",
	}

	gemfileData, _ := os.ReadFile(filepath.Join(dir, "Gemfile"))
	gemfileContent := strings.ToLower(string(gemfileData))

	if strings.Contains(gemfileContent, "gem 'rails'") || strings.Contains(gemfileContent, "gem \"rails\"") {
		svc.Framework = "rails"
		svc.BuildCommand = "bundle exec rake assets:precompile"
		svc.StartCommand = "bundle exec rails server -b 0.0.0.0 -p 3000"
	} else {
		svc.Framework = "ruby"
		svc.StartCommand = "bundle exec rackup --host 0.0.0.0 -p 3000"
	}

	return svc
}