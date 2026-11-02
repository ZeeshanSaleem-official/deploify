package dtos

// GitRepositoryResponse is the lean DTO returned to the frontend
// when listing a user's repositories from any Git provider.
type GitRepositoryResponse struct {
	ID            int64  `json:"id"`
	Name          string `json:"name"`
	FullName      string `json:"fullName"`
	Private       bool   `json:"private"`
	HTMLURL       string `json:"htmlUrl"`
	Description   string `json:"description"`
	DefaultBranch string `json:"defaultBranch"`
	Language      string `json:"language"`
	UpdatedAt     string `json:"updatedAt"`
}

// GitHubRepo maps the fields we care about from the GitHub /user/repos API.
type GitHubRepo struct {
	ID            int64  `json:"id"`
	Name          string `json:"name"`
	FullName      string `json:"full_name"`
	Private       bool   `json:"private"`
	HTMLURL       string `json:"html_url"`
	Description   string `json:"description"`
	DefaultBranch string `json:"default_branch"`
	Language      string `json:"language"`
	UpdatedAt     string `json:"updated_at"`
}

// ToResponse converts a GitHubRepo to the generic GitRepositoryResponse.
func (r *GitHubRepo) ToResponse() GitRepositoryResponse {
	return GitRepositoryResponse{
		ID:            r.ID,
		Name:          r.Name,
		FullName:      r.FullName,
		Private:       r.Private,
		HTMLURL:       r.HTMLURL,
		Description:   r.Description,
		DefaultBranch: r.DefaultBranch,
		Language:      r.Language,
		UpdatedAt:     r.UpdatedAt,
	}
}

// GitLabRepo maps the fields we care about from the GitLab /projects API.
type GitLabRepo struct {
	ID                int64  `json:"id"`
	Name              string `json:"name"`
	PathWithNamespace string `json:"path_with_namespace"`
	Visibility        string `json:"visibility"` // "private", "internal", or "public"
	WebURL            string `json:"web_url"`
	Description       string `json:"description"`
	DefaultBranch     string `json:"default_branch"`
	LastActivityAt    string `json:"last_activity_at"`
}

// ToResponse converts a GitLabRepo to the generic GitRepositoryResponse.
func (r *GitLabRepo) ToResponse() GitRepositoryResponse {
	return GitRepositoryResponse{
		ID:            r.ID,
		Name:          r.Name,
		FullName:      r.PathWithNamespace,
		Private:       r.Visibility == "private",
		HTMLURL:       r.WebURL,
		Description:   r.Description,
		DefaultBranch: r.DefaultBranch,
		Language:      "", // GitLab doesn't include language in list endpoint
		UpdatedAt:     r.LastActivityAt,
	}
}

// BitbucketRepo maps the fields we care about from the Bitbucket /repositories API.
type BitbucketRepo struct {
	UUID      string `json:"uuid"`
	Slug      string `json:"slug"`
	Name      string `json:"name"`
	FullName  string `json:"full_name"`
	IsPrivate bool   `json:"is_private"`
	Links     struct {
		HTML struct {
			Href string `json:"href"`
		} `json:"html"`
	} `json:"links"`
	Description string `json:"description"`
	MainBranch  *struct {
		Name string `json:"name"`
	} `json:"mainbranch"`
	Language  string `json:"language"`
	UpdatedOn string `json:"updated_on"`
}

// ToResponse converts a BitbucketRepo to the generic GitRepositoryResponse.
func (r *BitbucketRepo) ToResponse() GitRepositoryResponse {
	defaultBranch := "main"
	if r.MainBranch != nil && r.MainBranch.Name != "" {
		defaultBranch = r.MainBranch.Name
	}

	return GitRepositoryResponse{
		ID:            0, // Bitbucket uses UUIDs, we skip numeric ID
		Name:          r.Name,
		FullName:      r.FullName,
		Private:       r.IsPrivate,
		HTMLURL:       r.Links.HTML.Href,
		Description:   r.Description,
		DefaultBranch: defaultBranch,
		Language:      r.Language,
		UpdatedAt:     r.UpdatedOn,
	}
}

// BitbucketReposResponse wraps the paginated response from Bitbucket's repositories API.
type BitbucketReposResponse struct {
	Values []BitbucketRepo `json:"values"`
}

// BitbucketPermissionEntry wraps a repository inside a permission object
// returned by the /user/permissions/repositories endpoint.
type BitbucketPermissionEntry struct {
	Repository BitbucketRepo `json:"repository"`
}

// BitbucketPermissionsResponse wraps the paginated response from
// Bitbucket's /user/permissions/repositories endpoint.
type BitbucketPermissionsResponse struct {
	Values []BitbucketPermissionEntry `json:"values"`
}

// BitbucketWorkspace represents a single workspace from the /2.0/workspaces endpoint.
type BitbucketWorkspace struct {
	Slug string `json:"slug"`
	Name string `json:"name"`
}

// BitbucketWorkspacesResponse wraps the paginated response from
// Bitbucket's /2.0/workspaces endpoint.
type BitbucketWorkspacesResponse struct {
	Values []struct {
		// The new API nests the slug inside a workspace object
		Workspace struct {
			Slug string `json:"slug"`
		} `json:"workspace"`
	} `json:"values"`
}