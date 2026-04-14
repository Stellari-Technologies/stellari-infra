#!/usr/bin/env node

// ============================================================================
// BIN/STELLARI-INFRA.TS - CDK Application Entrypoint
// ============================================================================
//
// WHAT IS THIS?
// - The main bootstrap file for the AWS CDK application in this repo.
// - CDK executes this file when you run synth, diff, or deploy commands.
//
// HOW IS IT USED?
// - cdk.json points the CDK CLI at this file.
// - This file creates a CDK App instance and registers one or more stacks.
// - The selected environment is read from CDK context, defaulting to `dev`.
//
// WHY KEEP THIS SMALL?
// - This file should explain the top-level deployment shape only.
// - Actual infrastructure resources should live in lib/stacks or lib/constructs.
// - Keeping the entrypoint thin makes it easier to reason about multiple stacks
//   as the infra repo grows.
//
// ============================================================================

import * as cdk from 'aws-cdk-lib'
import { getEnvironmentConfig } from '../lib/config/environment-config'
import { StellariPlatformFoundationStack } from '../lib/stacks/platform-foundation-stack'

// CDK application container. Every stack in this repo will be attached to this
// app instance before synthesis.
const app = new cdk.App()

// Environment selection is intentionally simple at this stage, but it is now
// backed by a shared config object so the repo structure reflects the rollout
// path: local first, then a shared dev environment, and only later staging and
// production.
// Example usage:
//   npm run synth -- --context env=dev
//   npm run synth -- --context env=staging
//   npm run synth -- --context env=prod
const environment = getEnvironmentConfig(app.node.tryGetContext('env') as string | undefined)

// Register the initial foundation stack. This is the first place where shared
// platform-level infrastructure will be modeled for each environment.
new StellariPlatformFoundationStack(app, `StellariPlatform-${environment.name}`, {
  description: `Stellari platform foundation stack (${environment.name})`,
  environment,
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
})