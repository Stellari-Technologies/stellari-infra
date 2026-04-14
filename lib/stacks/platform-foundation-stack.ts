// ============================================================================
// LIB/STACKS/PLATFORM-FOUNDATION-STACK.TS - Initial CDK Stack
// ============================================================================
//
// WHAT IS THIS?
// - The first AWS CDK stack for the infra repo.
// - Intended to become the base platform definition for Stellari environments.
//
// HOW IS IT USED?
// - Instantiated from bin/stellari-infra.ts.
// - Receives a logical environment name such as dev, staging, or prod.
// - Will eventually own or compose foundational resources for the platform.
//
// WHY START WITH A LIGHTWEIGHT STACK?
// - The repo needs a working CDK structure before committing to all AWS design
//   decisions.
// - A small stack makes synth/diff/deploy workflows understandable first.
// - Real resources can be added incrementally without reworking the project
//   layout later.
//
// ============================================================================

import { CfnOutput, Stack, StackProps, Tags } from 'aws-cdk-lib'
import { Construct } from 'constructs'
import { EnvironmentConfig } from '../config/environment-config'

// Custom props extend standard CDK StackProps with a required logical
// environment name. We keep this explicit because most Stellari infrastructure
// decisions will vary by environment.
export interface StellariPlatformFoundationStackProps extends StackProps {
  environment: EnvironmentConfig
}

export class StellariPlatformFoundationStack extends Stack {
  constructor(scope: Construct, id: string, props: StellariPlatformFoundationStackProps) {
    super(scope, id, props)

    // Tags make deployed AWS resources easier to search, audit, and cost-track.
    Tags.of(this).add('Project', 'stellari')
    Tags.of(this).add('Environment', props.environment.name)
    Tags.of(this).add('ManagedBy', 'aws-cdk')

    // START HERE:
    // This stack is intentionally light. It gives the repo a working CDK
    // application without forcing infrastructure decisions too early.
    // The immediate next resources to add here should support the shared dev
    // environment first:
    // - ECR repositories for api and web images
    // - ECS cluster / services
    // - RDS PostgreSQL
    // - IAM roles and policies
    // - CodePipeline / CodeBuild infrastructure for automatic dev deployment
    //
    // As the stack grows, split cohesive concerns into constructs or separate
    // stacks rather than letting one file become a monolith.

    // These outputs are placeholders so the stack always produces something
    // meaningful during synth and gives developers visible confirmation that the
    // environment context is being wired correctly.
    new CfnOutput(this, 'EnvironmentName', {
      value: props.environment.name,
      description: 'Logical deployment environment for this stack.',
    })

    new CfnOutput(this, 'EnvironmentLabel', {
      value: props.environment.label,
      description: 'Human-readable description of the selected environment.',
    })

    new CfnOutput(this, 'EnvironmentPurpose', {
      value: props.environment.purpose,
      description: 'What this environment is intended to be used for.',
    })

    new CfnOutput(this, 'NextStep', {
      value: 'Build the shared dev environment first, then add staging and production resources once the deployment pattern is stable.',
      description: 'Guide for the next CDK iteration.',
    })
  }
}