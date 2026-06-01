package analyzer

import (
	"encoding/json"
	"os"
	"path/filepath"
)

type packageJSON struct {
	Name         string            `json:"name"`
	Scripts      map[string]string `json:"scripts"`
	Dependencies map[string]string `json:"dependencies"`
	DevDeps      map[string]string `json:"devDependencies"`
}

func detectNodeService(dir string, relPath string) *DetectedService {
	svc := &DetectedService{
		RootDirectory:  relPath,
		Runtime:        "node",
		RuntimeVersion: "20",
		InstallCommand: "npm install",
		Port:           3000,
	}

	pkg := readPackageJSON(dir)
	if pkg == nil {
		svc.Framework = "node"
		svc.ServiceType = "web_server"
		svc.StartCommand = "node index.js"
		return svc
	}

	allDeps := mergeMaps(pkg.Dependencies, pkg.DevDeps)

	// Detect framework from dependencies
	switch {
	case allDeps["next"] != "":
		svc.Framework = "nextjs"
		svc.ServiceType = "web_server"
		svc.BuildCommand = "npm run build"
		svc.StartCommand = "npm start"
		svc.OutputDirectory = ".next"
		svc.Port = 3000

	case allDeps["vite"] != "" && (allDeps["react"] != "" || allDeps["vue"] != "" || allDeps["svelte"] != ""):
		svc.Framework = "vite"
		svc.ServiceType = "static_site"
		svc.BuildCommand = "npm run build"
		svc.OutputDirectory = "dist"

	case allDeps["react-scripts"] != "":
		svc.Framework = "cra"
		svc.ServiceType = "static_site"
		svc.BuildCommand = "npm run build"
		svc.OutputDirectory = "build"

	case allDeps["express"] != "" || allDeps["fastify"] != "" || allDeps["koa"] != "" || allDeps["hono"] != "":
		svc.Framework = "express"
		svc.ServiceType = "web_server"
		if startScript, ok := pkg.Scripts["start"]; ok {
			svc.StartCommand = startScript
		} else {
			svc.StartCommand = "node index.js"
		}
		if _, ok := pkg.Scripts["build"]; ok {
			svc.BuildCommand = "npm run build"
		}

	default:
		// Generic Node.js project
		if _, ok := pkg.Scripts["build"]; ok {
			svc.BuildCommand = "npm run build"
		}
		if _, ok := pkg.Scripts["start"]; ok {
			svc.Framework = "node"
			svc.ServiceType = "web_server"
			svc.StartCommand = "npm start"
		} else {
			svc.Framework = "node"
			svc.ServiceType = "static_site"
			svc.OutputDirectory = "dist"
		}
	}

	// Detect package manager
	if hasFile(dir, "yarn.lock") {
		svc.InstallCommand = "yarn install"
		if svc.BuildCommand == "npm run build" {
			svc.BuildCommand = "yarn build"
		}
		if svc.StartCommand == "npm start" {
			svc.StartCommand = "yarn start"
		}
	} else if hasFile(dir, "pnpm-lock.yaml") {
		svc.InstallCommand = "pnpm install"
		if svc.BuildCommand == "npm run build" {
			svc.BuildCommand = "pnpm run build"
		}
		if svc.StartCommand == "npm start" {
			svc.StartCommand = "pnpm start"
		}
	} else if hasFile(dir, "bun.lockb") || hasFile(dir, "bun.lock") {
		svc.InstallCommand = "bun install"
		if svc.BuildCommand == "npm run build" {
			svc.BuildCommand = "bun run build"
		}
		if svc.StartCommand == "npm start" {
			svc.StartCommand = "bun start"
		}
	}

	return svc
}

func readPackageJSON(dir string) *packageJSON {
	data, err := os.ReadFile(filepath.Join(dir, "package.json"))
	if err != nil {
		return nil
	}
	var pkg packageJSON
	if err := json.Unmarshal(data, &pkg); err != nil {
		return nil
	}
	return &pkg
}