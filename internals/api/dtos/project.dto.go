package dtos

import "github.com/ixismail/backend-deploify/internals/analyzer"

// ── Analyze Request (Step 1: User enters URL) ──

type AnalyzeRepoRequest struct {
	GitRepoUrl string `json:"gitRepoUrl" validate:"required,url"`
}

type AnalyzeRepoResponse struct {
	RepoName   string                     `json:"repoName"`
	GitBranch  string                     `json:"gitBranch"`
	IsMonorepo bool                       `json:"isMonorepo"`
	Services   []analyzer.DetectedService `json:"services"`
}

// ── Create Project (Step 2: User reviews & clicks Deploy) ──

type CreateProjectRequest struct {
	Name        string                   `json:"name"        validate:"required,min=1,max=255"`
	GitRepoUrl  string                   `json:"gitRepoUrl"  validate:"required,url"`
	GitBranch   string                   `json:"gitBranch"   validate:"required"`
	GitProvider string                   `json:"gitProvider"`
	Description string                   `json:"description"`
	IsMonorepo  bool                     `json:"isMonorepo"`
	Services    []CreateServiceRequest   `json:"services"    validate:"required,min=1,dive"`
	EnvVars     []CreateEnvVarRequest    `json:"envVars"`
}

type CreateServiceRequest struct {
	Name            string `json:"name"            validate:"required,min=1,max=255"`
	RootDirectory   string `json:"rootDirectory"   validate:"required"`
	ServiceType     string `json:"serviceType"     validate:"required,oneof=static_site web_server"`
	Framework       string `json:"framework"`
	Runtime         string `json:"runtime"         validate:"required,oneof=node go python docker"`
	RuntimeVersion  string `json:"runtimeVersion"`
	InstallCommand  string `json:"installCommand"`
	BuildCommand    string `json:"buildCommand"`
	StartCommand    string `json:"startCommand"`
	OutputDirectory string `json:"outputDirectory"`
	Port            int    `json:"port"            validate:"omitempty,min=1,max=65535"`
}

type CreateEnvVarRequest struct {
	Key       string   `json:"key"       validate:"required,min=1,max=255"`
	Value     string   `json:"value"     validate:"required"`
	IsSecret  bool     `json:"isSecret"`
	ServiceId   string   `json:"serviceId"` // Empty = project-wide
	ServiceName string   `json:"serviceName"` // Used during project creation to link to a service before it has an ID
	Target      []string `json:"target"`    // ["production", "preview", "development"]
}

// ── Update Project ──

type UpdateProjectNameRequest struct {
	Name string `json:"name" validate:"required,min=1,max=255"`
}

type UpdateProjectSlugRequest struct {
	Slug string `json:"slug" validate:"required,min=1,max=255"`
}

type UpdateProjectDescriptionRequest struct {
	Description string `json:"description" validate:"max=2048"`
}

type ToggleProjectFavoriteRequest struct {
	IsFavorite bool `json:"isFavorite"`
}

// ── Response DTOs ──

type ProjectResponse struct {
	ID          string            `json:"id"`
	Name        string            `json:"name"`
	Slug        string            `json:"slug"`
	GitRepoUrl  string            `json:"gitRepoUrl"`
	GitBranch   string            `json:"gitBranch"`
	GitProvider string            `json:"gitProvider"`
	IsMonorepo  bool              `json:"isMonorepo"`
	IsFavorite  bool              `json:"isFavorite"`
	Description string            `json:"description"`
	Services    []ServiceResponse `json:"services"`
	CreatedAt   string            `json:"createdAt"`
}

type ServiceResponse struct {
	ID              string `json:"id"`
	Name            string `json:"name"`
	Slug            string `json:"slug"`
	RootDirectory   string `json:"rootDirectory"`
	ServiceType     string `json:"serviceType"`
	Framework       string `json:"framework"`
	Runtime         string `json:"runtime"`
	RuntimeVersion  string `json:"runtimeVersion"`
	InstallCommand  string `json:"installCommand"`
	BuildCommand    string `json:"buildCommand"`
	StartCommand    string `json:"startCommand"`
	OutputDirectory string `json:"outputDirectory"`
	Port            int    `json:"port"`
	DefaultSubdomain string `json:"defaultSubdomain"`
	DeploymentID    string `json:"deploymentId,omitempty"`
	LatestDeployment *DeploymentResponse `json:"latestDeployment,omitempty"`
	LatestBuildLogs  []string            `json:"latestBuildLogs,omitempty"`
	LatestDeployLogs []string            `json:"latestDeployLogs,omitempty"`
}

type DeploymentResponse struct {
	ID               string `json:"id"`
	ServiceID        string `json:"serviceId"`
	ServiceName      string `json:"serviceName,omitempty"`
	ProjectName      string `json:"projectName,omitempty"`
	DeploymentNumber int    `json:"deploymentNumber"`
	Status           string `json:"status"`
	CommitHash       string `json:"commitHash"`
	CommitMessage    string `json:"commitMessage"`
	Branch           string `json:"branch"`
	TriggeredBy      string `json:"triggeredBy"`
	BuildDurationMs  int    `json:"buildDurationMs"`
	DeployDurationMs int    `json:"deployDurationMs"`
	ErrorMessage     string `json:"errorMessage,omitempty"`
	DeploymentUrl    string `json:"deploymentUrl,omitempty"`
	CreatedAt        string `json:"createdAt"`
	FinishedAt       string `json:"finishedAt,omitempty"`
}

type EnvVarResponse struct {
	ID        string   `json:"id"`
	ProjectId string   `json:"projectId"`
	ServiceId string   `json:"serviceId"` // Empty if project-wide
	Key       string   `json:"key"`
	Value     string   `json:"value"` // Decrypted value or masked
	IsSecret  bool     `json:"isSecret"`
	Target    []string `json:"target"`
	CreatedAt string   `json:"createdAt"`
}

type DomainResponse struct {
	ID                 string `json:"id"`
	ServiceId          string `json:"serviceId"`
	Domain             string `json:"domain"`
	IsWwwRedirect      bool   `json:"isWwwRedirect"`
	VerificationStatus string `json:"verificationStatus"`
	VerificationToken  string `json:"verificationToken"`
	VerifiedAt         string `json:"verifiedAt,omitempty"`
	CreatedAt          string `json:"createdAt"`
}

type AddDomainRequest struct {
	Domain        string `json:"domain" validate:"required,min=3"`
	IsWwwRedirect bool   `json:"isWwwRedirect"`
}
