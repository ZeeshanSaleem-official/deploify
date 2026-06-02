export interface User {
   id: string;
   email: string;
   fullName: string | null;
   avatarUrl: string | null;
   isVerified: boolean;
   createdAt: string;
   updatedAt: string;
}

export interface OauthConnection {
   id: string;
   userId: string;
   provider: string;
   providerUserId: string;
   providerUsername: string;
   providerAccessToken: string;
   providerRefreshToken: string | null;
   providerAccessTokenExpiresAt: string | null;
   createdAt: string;
   updatedAt: string;
}

export interface Project {
   id: string;
   userId: string;
   name: string;
   slug: string;
   gitRepoUrl: string;
   gitBranch: string;
   gitProvider: string | null;
   isMonorepo: boolean;
   description: string | null;
   isActive: boolean;
   createdAt: string;
   updatedAt: string;
   isFavorite: boolean;
}

export interface UserData {
   user: User;
   connections: OauthConnection[];
}
