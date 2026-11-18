# Deploify

An open-source, self-hosted Platform-as-a-Service (PaaS) written in **Go (`1.25.4`)** and **Next.js (`15.5.18` / React `19.1.0`)** for automated polyglot container synthesis, sparse Git repository inspection, and event-driven dynamic reverse proxying via **Traefik (`v2.11`)**.

---

## 1. Architecture Overview

Deploify integrates four core components orchestrated cleanly via [docker-compose.yml](./docker-compose.yml):

```text
  Browser / Evaluator (http://localhost:3000 & http://<subdomain>.localhost)
         │
         ├──────────────────────────────┐
         ▼                              ▼
  frontend-deploify             traefik:v2.11 (:80 / :443 / :8081)
  (Next.js 15 App Router)       Watches /var/run/docker.sock
         │  INTERNAL_BACKEND_URL        ▲
         ▼                              │ Dynamic container labels
  backend-deploify (:8080)              │ (`webproxy` bridge network)
  ├─ Go Chi REST API + SSE logs         │
  ├─ ZBSA Pre-Flight Analyzer ──────────┼──► Synthesized Runtime Containers
  ├─ In-Memory Dockerfile Synthesizer   │    (Nginx Alpine / Node 20 Alpine / Alpine 3.19)
  ├─ Asynq Worker (Redis 7)             │
  └─ PostgreSQL 15 (sqlc + migrations)  │
```

### Core Subsystems

1. **Zero-Blob Sparse Analysis (`ZBSA`) — [`backend-deploify/internals/analyzer/`](./backend-deploify/internals/analyzer/analyzer.go):**
   Uses Git partial clone semantics (`git clone --depth 1 --filter=blob:none --sparse`) and `--no-cone` sparse-checkout to inspect root and first-level configuration manifests (`package.json`, `go.mod`, `requirements.txt`, `pyproject.toml`, `Pipfile`, `composer.json`, `Gemfile`, `Dockerfile`, lockfiles) without downloading source code blobs during analysis.
2. **In-Memory Dockerfile Synthesis — [`backend-deploify/internals/deployer/engine.go`](./backend-deploify/internals/deployer/engine.go):**
   Synthesizes tailored Alpine and Nginx container recipes directly from detected stack metadata and builds them using Docker CLI:
   - **Static Sites (`static_site`):** Two-stage `<runtime>:<version>-alpine` builder (`node:20-alpine` default) + POSIX `/deploify_out` output-directory fallback (`OutputDirectory`, `dist`, `build`, `out`) -> `nginx:alpine` (`EXPOSE 80`).
   - **Go Services:** Two-stage `golang:<version>-alpine` (`1.22` default) builder (`CGO_ENABLED=0 GOOS=linux`, `-ldflags="-s -w"`) -> `alpine:3.19` + `ca-certificates` (`PORT=8080`).
   - **Interpreted Runtimes (`Node`, `Python`, `PHP`, `Ruby`):** Compact Alpine runtime builds (`node:20-alpine`, `python:3.12-alpine`, `php:8.2-alpine`, `ruby:3.2-alpine`) with sorted build-arg/env injection (`Section_5_5_Benchmark` also evaluates two-stage `npm install --omit=dev` Node/Express builds).
3. **Event-Driven Dynamic Routing — [`buildTraefikRouting`](./backend-deploify/internals/deployer/engine.go):**
   Attaches `traefik.enable=true`, router rules, and `webproxy` network membership directly as container labels. Traefik `v2.11` activates routes upon Docker daemon events without reload locks or daemon restarts:
   - **`ENVIRONMENT=dev` (default Docker Compose):** Routes ``Host(`<subdomain>.localhost`) || Host(`<subdomain>.deploify.cloud`)`` (plus custom domains) on Traefik entrypoint `web` (`:80`).
   - **`ENVIRONMENT=prod`:** Routes ``Host(`<subdomain>.deploify.cloud`)`` (plus custom domains) over `websecure` (`:443`) with TLS resolver `myresolver`.
4. **Resilient Control Plane & Zero-Key Local Mode — [`env.go`](./backend-deploify/internals/config/env/env.go), [`resend.go`](./backend-deploify/internals/mailer/resend.go):**
   PostgreSQL schema migrations (`0001`–`0005`) mount automatically on first boot. All external integrations (Resend, GitHub/GitLab/Bitbucket OAuth, Cloudinary, Gemini AI) degrade gracefully when unconfigured so evaluators can test the entire platform with zero external API keys.

---

## 2. Repository Structure

| Path | Purpose |
| :--- | :--- |
| [`backend-deploify/`](./backend-deploify) | Go (`1.25.4`) REST API, Asynq queue worker, ZBSA analyzer, Dockerfile synthesis deployer, SQL migrations, unit tests (`9` tests), and ZBSA benchmarks (`benchmarks/`). |
| [`frontend-deploify/`](./frontend-deploify) | Next.js (`15.5.18`) + React (`19.1.0`) + TypeScript (`5`) dashboard, authentication middleware, server actions, and multi-stage standalone Dockerfile. |
| [`Section_5_5_Benchmark/`](./Section_5_5_Benchmark) | Polyglot 20-repo × 3-trial container build & image-footprint benchmark comparing **Naive Docker**, **Nixpacks (`v1.39.0`)**, and **Deploify** (`verify_20_repos.go`, `verify_20_repos_test.go`, `benchmark_results.csv`). |
| [`fyp-benchmark/`](./fyp-benchmark) | 3-way concurrent routing latency benchmark (`n=100` containers × `3` trials) comparing **Event-Driven Traefik (`v2.11`)**, **Centralized Nginx (`200ms` Debounced)**, and **Centralized Nginx (Unbatched)** (`verify_table5.go`, `verify_table5_test.go`, `routing_benchmark_results.csv`). |
| [`docker-compose.yml`](./docker-compose.yml) | Unified 5-service stack (`postgres:15-alpine`, `redis:7-alpine`, `traefik:v2.11`, `backend`, `frontend`). |
| [`.env.example`](./.env.example) | Root environment variable template (optional; Compose includes safe local defaults out of the box). |
| [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) | Automated CI validating Compose configuration, Go `vet`/`test` across all 3 modules, and frontend TypeScript compilation. |

---

## 3. Prerequisites

* **Full Platform Stack:** `Docker Engine >= 24.0` with **Docker Compose v2** (`docker compose`). Ports `80`, `443`, `3000`, `5432`, `6379`, `8080`, and `8081` should be available on localhost.
* **Native Benchmark & Test Execution (Optional):**
  * `Go >= 1.25.4` (builds both the Go `1.25.4` backend and the Go `1.22` benchmark modules)
  * `Node.js >= 20` & `npm` (for frontend checks)
  * `Git >= 2.38` (with partial clone / sparse-checkout support)
  * `Nixpacks v1.39.0` (optional — `Section_5_5_Benchmark` automatically benchmarks Nixpacks if `nixpacks` is in `PATH`, or records `skipped` when absent)

---

## 4. Quickstart (`docker compose up -d --build`)

1. *(Optional)* Copy [`.env.example`](./.env.example) to `.env` if you wish to customize secrets or add OAuth / Resend / Gemini API keys. With no `.env` file, built-in local evaluation defaults apply automatically.
2. Start all five services cleanly:
   ```bash
   docker compose up -d --build
   ```
3. Verify services and open endpoints:
   * **Web Dashboard:** `http://localhost:3000`
   * **Backend API Health Check:** `http://localhost:8080` (`Welcome to the API`)
   * **Traefik Dashboard:** `http://localhost:8081`
   * **Deployed Apps:** `http://<subdomain>.localhost` (no `/etc/hosts` edits required on modern browsers/hosts)

### Local Account Verification Walkthrough (No Email Key Required)

When `RESEND_API_KEY` is blank, the Asynq mailer logs the exact account verification and password-reset URLs directly to backend stdout:

```bash
docker compose logs -f backend
```

1. Register a user at `http://localhost:3000/register`.
2. Copy the `/verify-email?token=...` link from `docker compose logs -f backend` and open it in your browser.
3. Log in at `http://localhost:3000/login`, navigate to **New Project**, create a project with a public Git URL (e.g. a React/Vite/Node/Go repository), trigger deployment, monitor live SSE build logs, and open the synthesized service on `http://<subdomain>.localhost`.

To stop the stack cleanly (preserving database volumes unless `-v` is passed):

```bash
docker compose down
```

---

## 5. Verification & Unit Tests

Run all automated offline checks matching `.github/workflows/ci.yml`:

```bash
# 1. Validate Docker Compose configuration
docker compose config > /dev/null

# 2. Backend Go vet and unit tests (jwt, env, deployer)
cd backend-deploify && go vet ./... && go test -count=1 -v ./...

# 3. Section 5.5 build-benchmark unit tests
cd ../Section_5_5_Benchmark && go vet ./... && go test -count=1 -v ./...

# 4. Concurrent routing-benchmark unit tests
cd ../fyp-benchmark && go vet ./... && go test -count=1 -v ./...

# 5. Frontend TypeScript type-checking
cd ../frontend-deploify && npm ci --no-audit --no-fund && npx tsc --noEmit
```

---

## 6. Reproducing Empirical Benchmarks

Raw recorded CSV datasets from the published study are included directly in [`Section_5_5_Benchmark/benchmark_results.csv`](./Section_5_5_Benchmark/benchmark_results.csv) and [`fyp-benchmark/routing_benchmark_results.csv`](./fyp-benchmark/routing_benchmark_results.csv). Use native host shells (with Docker running) to regenerate fresh measurements:

### Suite 1 — Polyglot Container Size, Correctness & SOTA Build Time (`Section_5_5_Benchmark`)

Evaluates 20 deterministic repositories (`5` React/`build`, `5` Vite/`dist`, `5` Node/Express, `5` Go/Alpine) across **Naive Single-Stage Docker**, **Nixpacks**, and **Deploify**:

```bash
cd Section_5_5_Benchmark
go run . -repos 20 -trials 3 -out benchmark_results.csv
```

Flags: `-repos 1..20`, `-trials N`, `-no-cache`, `-skip-nixpacks`, `-skip-pull`, `-timeout 10m`, `-v`.

**Recorded Aggregate Results (`20` repos × `3` trials = `60` runs/engine):**

| Application Stack | Naive Docker (MB) | Nixpacks v1.39.0 (MB) | **Deploify (MB)** | Mean Build Time (s)<br>(Naive / Nixpacks / **Deploify**) | Pass Rate | Size Reduction vs. Nixpacks |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Static Site (React + Vite) | `83.28 ± 5.04` | `252.60 ± 2.10` | **`25.14 ± 0.00`** | `14.28` / `38.54` / **`10.16`** | `30/30` (`100%`) | **`-90.0%`** |
| Node.js / Express | `406.17 ± 6.13` | `258.36 ± 2.61` | **`49.20 ± 2.53`** | `14.60` / `47.36` / **`8.58`** | `15/15` (`100%`) | **`-81.0%`** |
| Go / Alpine | `304.00 ± 0.00` | `32.37 ± 0.00` | **`5.49 ± 0.00`** | `7.46` / `40.60` / **`5.57`** | `15/15` (`100%`) | **`-83.0%`** |
| **Overall (`60` runs/engine)** | **`219.18 ± 141.88`** | **`198.98 ± 97.05`** | **`26.24 ± 15.67`** | `12.65` / `41.26` / **`8.62`** | **`60/60` (`100%`)** | **`-86.8%`** |

### Suite 2 — Concurrent Reverse-Proxy Route Activation (`fyp-benchmark`)

Compares **Event-Driven Traefik (`v2.11`)**, **Centralized Nginx (`200ms` Debounced Coalesced Reloads)**, and **Centralized Nginx (Unbatched Reloads)** under concurrent container spawns:

```bash
cd fyp-benchmark
go run . -n 100 -trials 3 -debounce-ms 200 -out routing_benchmark_results.csv
```

**Recorded Aggregate Results (`100` concurrent `traefik/whoami` containers × `3` trials = `300`/architecture):**

| Architecture | Succeeded / Total | Mean of Trial Means ± SD (s) | Avg Median (s) | Avg P99 (s) |
| :--- | :---: | :---: | :---: | :---: |
| **Traefik `v2.11` (Deploify)** | **`300 / 300` (`100.0%`)** | `23.48 ± 4.73` | `24.88` | **`32.02`** |
| **Centralized Nginx (`200ms` Debounced)** | `300 / 300` (`100.0%`) | `23.14 ± 2.64` | `24.64` | `32.40` |
| **Centralized Nginx (Unbatched)** | `234 / 300` (`78.0%`) | `29.59 ± 3.14` | `32.49` | `44.81` |

### Suite 3 — Zero-Blob Sparse Analysis (`backend-deploify/benchmarks`)

Run from inside `backend-deploify/`:

```bash
cd backend-deploify

# Generate the 50 synthetic multi-stack repositories (./synthetic_dataset) and evaluate ZBSA:
go run ./benchmarks/generate_synthetic_repos
go run ./benchmarks/verify_table4

# Evaluate ZBSA against 5 open-source enterprise repositories (requires network access):
go run ./benchmarks/verify_real_repos
```

*(Note: `backend-deploify/internals/analyzer/analyzer.go` inspects root and first-level directories (`*/package.json`, `*/go.mod`, etc.); deeper nested packages in large monorepos represent an explicit scope boundary documented in the accompanying publication.)*

---

## 7. Authors, Citation & License

* **Authors:** Zeeshan Saleem (`muhammadzeeshan00q@gmail.com`), Muhammad Ismail, Mubbashra Anwar — Department of Software Engineering, Faculty of Information Technology (FOIT), University of Central Punjab, Lahore, Pakistan.
* **Citation:** See [`CITATION.cff`](./CITATION.cff).
* **License:** Released under the [MIT License](./LICENSE).
