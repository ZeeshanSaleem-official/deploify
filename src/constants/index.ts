import { FaGithub, FaGitlab, FaBitbucket } from "react-icons/fa";

export const PROVIDERS = [
    {
        id: "github", name: "GitHub", icon: FaGithub,
        connectUrl: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/oauth/github`
    },
    {
        id: "gitlab", name: "GitLab", icon: FaGitlab,
        connectUrl: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/oauth/gitlab`
    },
    {
        id: "bitbucket", name: "Bitbucket", icon: FaBitbucket,
        connectUrl: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/oauth/bitbucket`
    },
];

// Language color map for the dot indicator
export const LANG_COLORS: Record<string, string> = {
    TypeScript: "#3178c6",
    JavaScript: "#f1e05a",
    Python: "#3572A5",
    Go: "#00ADD8",
    Rust: "#dea584",
    Java: "#b07219",
    Ruby: "#701516",
    PHP: "#4F5D95",
    "C#": "#178600",
    "C++": "#f34b7d",
    C: "#555555",
    HTML: "#e34c26",
    CSS: "#563d7c",
    Shell: "#89e051",
    Dart: "#00B4AB",
    Kotlin: "#A97BFF",
    Swift: "#F05138",
    Vue: "#41b883",
    Svelte: "#ff3e00",
};
