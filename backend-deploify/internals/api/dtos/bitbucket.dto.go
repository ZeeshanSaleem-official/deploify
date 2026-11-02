package dtos

// BitbucketUser represents the relevant user information retrieved from Bitbucket's API.
type BitbucketUser struct {
	UUID        string `json:"uuid"`
	Username    string `json:"username"`
	DisplayName string `json:"display_name"`
	Links       struct {
		Avatar struct {
			Href string `json:"href"`
		} `json:"avatar"`
	} `json:"links"`
	Email string `json:"-"`
}

// BitbucketEmailsResponse represents the response when fetching user emails from Bitbucket.
type BitbucketEmailsResponse struct {
	Values []struct {
		Email       string `json:"email"`
		IsPrimary   bool   `json:"is_primary"`
		IsConfirmed bool   `json:"is_confirmed"`
	} `json:"values"`
}
