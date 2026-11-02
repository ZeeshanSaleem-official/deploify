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
   services: Service[];
}

export interface UserData {
   user: User;
   connections: OauthConnection[];
}

export interface Service {
   id: string;
   slug: string;
   name: string;
   rootDirectory: string;
   serviceType: string;
   framework: string;
   runtime: string;
   runtimeVersion: string;
   installCommand: string;
   buildCommand: string;
   startCommand: string;
   outputDirectory: string;
   port: number;
   defaultSubdomain: string;
}

export interface AnalysisResult {
   repoName: string;
   gitBranch: string;
   isMonorepo: boolean;
   services: Service[];
   cloneDir: string;
}

export interface DeploymentLog {
   message: string;
   level: string;
   timestamp?: string;
}

export type Connection = {
    provider: string;
    providerUsername: string;
};

export type Repository = {
    id: number;
    name: string;
    fullName: string;
    private: boolean;
    htmlUrl: string;
    description: string;
    defaultBranch: string;
    language: string;
    updatedAt: string;
};

export interface RepositoryBrowserProps {
    connections: Connection[];
}

export interface EnvVar {
   id: string;
   projectId: string;
   serviceId: string;
   key: string;
   value: string;
   isSecret: boolean;
   target: string[];
   createdAt: string;
}
