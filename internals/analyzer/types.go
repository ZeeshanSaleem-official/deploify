package analyzer

type DetectedService struct {
	Name           string `json:"name"`
	RootDirectory  string `json:"rootDirectory"`
	ServiceType    string `json:"serviceType"`
	Framework      string `json:"framework"`
	Runtime        string `json:"runtime"`
	RuntimeVersion string `json:"runtimeVersion"`
	InstallCommand string `json:"installCommand"`
	BuildCommand   string `json:"buildCommand"`
	StartCommand   string `json:"startCommand"`
	OutputDirectory string `json:"outputDirectory"`
	Port           int    `json:"port"`
	HasDockerfile  bool   `json:"hasDockerfile"`
}

type AnalysisResult struct {
	IsMonorepo bool               `json:"isMonorepo"`
	Services   []DetectedService  `json:"services"`
	RepoName   string             `json:"repoName"`
	GitBranch  string             `json:"gitBranch"`
}
