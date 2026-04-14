# Stellari Infra

Shared orchestration, deployment planning, and environment-level tooling for the Stellari platform.

This repository is the place for infrastructure concerns that sit above a single service repo.

- `stellari-api` owns backend application code, API Dockerfiles, and service-level build logic.
- `stellari-web` owns frontend application code, nginx container packaging, and web build logic.
- `stellari-infra` owns how those services run together locally and how the team reasons about deployment architecture and production changes.

## Purpose

This repo should contain shared platform setup, such as:

- Local multi-service orchestration for developers.
- Environment progression and deployment architecture documentation.
- Deployment process documentation.
- Shared scripts for running the stack together.
- IaC and deployment config for AWS environments as they are introduced.

This repo should not contain API business logic or frontend application code.

## IaC Approach

This repo now uses AWS CDK as the AWS-native infrastructure-as-code layer.

Why CDK here:

1. It is AWS-native and synthesizes to CloudFormation.
2. The team is already using TypeScript, so CDK keeps the infra language aligned with the application repos.
3. It is easier to evolve for ECS, ECR, RDS, IAM, and CodePipeline than raw CloudFormation templates.

### What CDK should manage here

- ECR repositories for API and web images.
- ECS cluster and services.
- RDS PostgreSQL.
- IAM roles and policies.
- Load balancer and networking as needed.
- CodePipeline and CodeBuild resources.

### Current CDK status

The repo now contains a minimal working CDK TypeScript application plus a small environment-config layer so the code reflects the actual rollout plan: local development first, then a shared AWS dev environment, and only later staging and production.

Relevant files:

- `package.json`
	- CDK and TypeScript dependencies.
	- Defines the operational npm commands for synth, diff, and deploy.
	- Kept as strict JSON for npm compatibility, so explanation lives here instead of inline comments.
- `cdk.json`
	- CDK app entrypoint configuration.
	- Tells CDK which TypeScript bootstrap file to execute.
	- Kept as strict JSON for CDK compatibility, so explanation lives here instead of inline comments.
- `bin/stellari-infra.ts`
	- CDK application bootstrap.
- `lib/config/environment-config.ts`
	- Central definition of the recognized environments.
	- Encodes which environments are deployable with CDK today versus later.
- `lib/stacks/platform-foundation-stack.ts`
	- Initial foundation stack placeholder.
- `tsconfig.json`
	- TypeScript compiler rules for the CDK app.
	- Supports inline comments and explains each important compiler choice directly in the file.

## Environment Strategy

The immediate target is not production.

The repo is now structured around this progression:

1. `local`
	- Developers build in `stellari-api` and `stellari-web`.
	- They use this repo's Docker Compose scripts to test full-stack behavior locally.

2. `dev`
	- First shared AWS environment.
	- Used for team integration testing and automatic deployment of fresh images.

3. `staging`
	- Added later once the dev environment and deployment process are stable.

4. `prod`
	- Added only after runtime, release, and rollback patterns are well understood.

This keeps the repo aligned with the actual delivery path instead of pretending production is already designed.

## Current Architecture

Stellari currently uses containerized delivery for both the API and the web app.

### Service ownership

1. `stellari-api`
	 - Express + TypeScript backend.
	 - Produces a production Docker image for deployment.
	 - Already documents AWS CodePipeline -> CodeBuild -> ECR -> ECS flow.

2. `stellari-web`
	 - React + TypeScript frontend.
	 - Builds static assets with Vite.
	 - Serves production assets from an nginx container.

3. `stellari-infra`
	 - Runs both services together for local development.
	 - Documents the intended runtime architecture.
	 - Will be the natural place for shared deployment manifests and AWS environment definitions.

### Shared dev delivery model

The intended near-term AWS flow is:

1. Developers make application changes in `stellari-api` or `stellari-web`.
2. Developers validate cross-service behavior locally using this repo.
3. A push to the agreed integration branch triggers AWS CodePipeline.
4. CodeBuild builds the service container image.
5. The image is pushed to ECR.
6. The shared dev runtime pulls the image and deploys it.

For the backend, the current intended runtime target remains ECS Fargate.

For the frontend, this repo still assumes containerized web delivery through an nginx container, which means the web app is treated as a deployable container image rather than only as static S3 content.

### Architecture diagram

```mermaid
flowchart TD
		Dev[Developer] --> APIRepo[stellari-api repo]
		Dev --> WebRepo[stellari-web repo]
		Dev --> InfraRepo[stellari-infra repo]

		APIRepo --> Local[Local validation via infra scripts]
		WebRepo --> Local

		APIRepo --> APIPipeline[AWS CodePipeline]
		WebRepo --> WebPipeline[AWS CodePipeline]

		APIPipeline --> APIBuild[CodeBuild]
		WebPipeline --> WebBuild[CodeBuild]

		APIBuild --> APIECR[ECR api image]
		WebBuild --> WebECR[ECR web image]

		APIECR --> Runtime[Shared dev runtime]
		WebECR --> Runtime

		Runtime --> APIService[API container]
		Runtime --> WebService[nginx web container]
		WebService --> Browser[Browser]
		Browser --> APIService
```

## Local Development Stack

This repo provides a top-level Docker Compose stack that runs:

1. PostgreSQL
2. API dev container
3. Web dev container
4. pgAdmin

### Why this lives here

The API and web repos each keep their own service-specific Docker setup.

This infra repo adds the shared composition layer so a developer can boot the full stack from one place without duplicating cross-repo wiring in every service repo.

The same repo also owns the AWS CDK application for cloud infrastructure.

- Use Docker Compose here for local multi-service development.
- Use CDK here for AWS environment definitions and deployment infrastructure.

## Quick Start

### Prerequisites

1. Docker Desktop installed.
2. Node.js + npm installed.
3. `stellari-api`, `stellari-web`, and `stellari-infra` cloned as sibling directories.

If Docker is missing on macOS:

```bash
brew install --cask docker
```

Then open Docker Desktop once before running scripts.

Expected layout:

```text
stellari-development/
	stellari-api/
	stellari-web/
	stellari-infra/
```

### Start the full stack

```bash
cp .env.example .env
./scripts/dev-up.sh
```

Available services:

- API: `http://localhost:3000`
- Web: `http://localhost:5173`
- pgAdmin: `http://localhost:5050`

### Follow logs

```bash
./scripts/dev-logs.sh
./scripts/dev-logs.sh api
./scripts/dev-logs.sh web
```

### Stop the stack

```bash
./scripts/dev-down.sh
```

## Repo Structure

The current layout is intentionally split by responsibility:

- `docker-compose.yml`
	- Local orchestration only.
	- Starts the full stack for developers.

- `scripts/`
	- Day-to-day local operations.
	- Start, stop, and inspect the stack without exposing raw compose commands.

- `bin/`
	- Thin CDK entrypoint.
	- Selects an environment and registers stacks.

- `lib/config/`
	- Shared environment planning metadata.
	- Keeps rollout stages explicit in code.

- `lib/stacks/`
	- AWS infrastructure stacks.
	- Starts with a foundation stack and grows into real environment definitions.

## AWS CDK Commands

Install dependencies first:

```bash
npm install
```

You do not need a global `aws-cdk` install for this repo.
The npm scripts use the project-local CDK CLI from `node_modules`.

Then use the CDK commands:

```bash
# Compile the CDK TypeScript app
npm run build

# Synthesize CloudFormation from CDK
npm run synth

# Compare local CDK with deployed state
npm run diff -- --context env=dev

# Deploy a stack
npm run deploy -- --context env=dev
```

Environment selection uses a simple CDK context value backed by `lib/config/environment-config.ts`:

```bash
npm run synth -- --context env=dev
npm run synth -- --context env=staging
npm run synth -- --context env=prod
```

`local` is part of the planning model, but it is not a CDK deployment target.
Local development is handled by Docker Compose and the helper scripts.

## Files In This Repo

- `docker-compose.yml`
	- Full local multi-service stack.
	- Uses sibling repo paths as build contexts.
	- Includes inline comments describing how the local stack is wired and why it belongs in infra.

- `.env.example`
	- Local port and path defaults.
	- Lets developers override repo locations or host ports if needed.
	- Includes inline comments describing when developers should change values.

- `.gitignore`
	- Documents which generated or local-only files stay out of Git.
	- Includes inline comments grouping ignore rules by purpose.

- `scripts/dev-up.sh`
	- Starts the full local stack and rebuilds images.
	- Includes an operational header explaining when to use it and why it exists.

- `scripts/dev-down.sh`
	- Stops the full local stack.
	- Includes an operational header explaining shutdown behavior.

- `scripts/dev-logs.sh`
	- Streams logs from all or selected services.
	- Includes an operational header explaining argument usage.

- `package.json`
	- Defines the repo's Node and CDK dependencies plus the main CDK commands.
	- Explanation is centralized here because JSON does not support safe inline comments.

- `cdk.json`
	- Configures the CDK CLI entrypoint and default feature flags.
	- Explanation is centralized here because JSON does not support safe inline comments.

- `bin/stellari-infra.ts`
	- CDK app entrypoint.
	- Includes inline comments describing environment selection and stack registration.

- `lib/config/environment-config.ts`
	- Defines `local`, `dev`, `staging`, and `prod` as the recognized environment path.
	- Makes the current priority explicit: shared dev first.

- `lib/stacks/platform-foundation-stack.ts`
	- Initial CDK stack for platform infrastructure.
	- Includes inline comments describing what should grow here over time.
	- Currently oriented toward building out the shared dev environment first.

- `tsconfig.json`
	- Explains the TypeScript compiler contract for the CDK app.
	- Includes inline comments because the tsconfig format supports them.

## How To Make Infrastructure Changes

There are two kinds of changes here, and they should be handled differently.

### 1. Application changes

Examples:

- New API endpoint.
- React page updates.
- UI fixes.
- Backend business logic changes.

These changes belong in the service repos:

- `stellari-api`
- `stellari-web`

Typical flow:

1. Make the code change in the service repo.
2. Test locally using this infra repo if the change affects cross-service behavior.
3. Push to the relevant branch.
4. Let the service pipeline build and deploy the new container image.

### 2. Infrastructure or deployment changes

Examples:

- Change container ports.
- Introduce a reverse proxy or load balancer rule.
- Update AWS deployment topology.
- Add shared dev, staging, or production environment configuration.
- Change image promotion or deployment process.

These changes belong in `stellari-infra`.

Typical flow:

1. Update the infra documentation or deployment definitions here.
2. Review how the change affects both API and web deployment.
3. Roll out the environment or pipeline update.
4. Deploy service repos afterward if they depend on the new infra behavior.

## Recommended Next Additions

As this repo evolves, the next logical additions are:

1. Shared dev AWS resources for ECR, ECS, RDS, IAM, and secrets.
2. Environment-specific CDK stacks or constructs once shared dev is stable.
3. Automatic deployment wiring from the agreed integration branch into shared dev.
4. Operational checks, health verification, and rollback notes for the dev environment.
5. Later-stage staging and production definitions after the shared dev path is proven.
