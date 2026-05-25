package analyzer

// DetectedService represents one deployable service found in a repository.
type DetectedService struct {
	Name           string `json:"name"`
	RootDirectory  string `json:"rootDirectory"`
	ServiceType    string `json:"serviceType"`    // "static_site" or "web_server"
	Framework      string `json:"framework"`       // "nextjs", "vite", "cra", "express", "go", "flask", "django", "fastapi", "docker"
	Runtime        string `json:"runtime"`         // "node", "go", "python", "docker"
	RuntimeVersion string `json:"runtimeVersion"`
	InstallCommand string `json:"installCommand"`
	BuildCommand   string `json:"buildCommand"`
	StartCommand   string `json:"startCommand"`
	OutputDirectory string `json:"outputDirectory"`
	Port           int    `json:"port"`
	HasDockerfile  bool   `json:"hasDockerfile"`
}

// AnalysisResult is the full result of analyzing a repository.
type AnalysisResult struct {
	IsMonorepo bool               `json:"isMonorepo"`
	Services   []DetectedService  `json:"services"`
	RepoName   string             `json:"repoName"`
	GitBranch  string             `json:"gitBranch"`
}
