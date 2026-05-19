package mailer

import (
	"bytes"
	"embed"
	"fmt"
	"html/template"
	"log"
)

//go:embed templates/*.html
var templateFS embed.FS

// Contains all the html templates in templates/*.html
var templates *template.Template

// init is the constructor that loads all templates into memory.
// We cache all templates in memory so we don't read from the disk on every email.
// This happens exactly once when the package is first imported.
func init() {
	tmpl, err := template.ParseFS(templateFS, "templates/*.html")
	if err != nil {
		log.Fatalf("failed to load templates: %v", err)
	}
	templates = tmpl
}

// Render executes a specific template with the provided data and returns the final HTML string.
func RenderTemplate(templateName string, data any) (string, error) {

	var buf bytes.Buffer

	// ExecuteTemplate looks up the specific file (e.g., "welcome.html") and injects the data.
	err := templates.ExecuteTemplate(&buf, templateName, data)
	if err != nil {
		return "", fmt.Errorf("failed to render template %s: %w", templateName, err)
	}

	return buf.String(), nil
}
