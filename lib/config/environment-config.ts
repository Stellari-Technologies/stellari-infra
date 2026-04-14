// ============================================================================
// LIB/CONFIG/ENVIRONMENT-CONFIG.TS - Environment Planning Metadata
// ============================================================================
//
// WHAT IS THIS?
// - Central definition of the deployment environments this repo recognizes.
// - Encodes the current rollout sequence so docs and CDK code stay aligned.
//
// WHY ADD THIS NOW?
// - The team is ready for local development today.
// - The next infrastructure target is a shared AWS dev environment.
// - Keeping that progression explicit avoids designing production too early.
//
// ============================================================================

export const environmentNames = ['local', 'dev', 'staging', 'prod'] as const

export type EnvironmentName = (typeof environmentNames)[number]

export interface EnvironmentConfig {
  name: EnvironmentName
  label: string
  kind: 'local' | 'shared' | 'pre-production' | 'production'
  deployableWithCdk: boolean
  purpose: string
}

export const environmentConfig: Record<EnvironmentName, EnvironmentConfig> = {
  local: {
    name: 'local',
    label: 'Local developer workspace',
    kind: 'local',
    deployableWithCdk: false,
    purpose: 'Run the full stack on a developer machine with Docker Compose for day-to-day application work.',
  },
  dev: {
    name: 'dev',
    label: 'Shared development environment',
    kind: 'shared',
    deployableWithCdk: true,
    purpose: 'First AWS environment for team integration testing, automatic container deployment, and shared validation.',
  },
  staging: {
    name: 'staging',
    label: 'Pre-production validation',
    kind: 'pre-production',
    deployableWithCdk: true,
    purpose: 'Later environment for release validation, smoke tests, and production-like checks.',
  },
  prod: {
    name: 'prod',
    label: 'Production',
    kind: 'production',
    deployableWithCdk: true,
    purpose: 'Customer-facing runtime environment with stricter operational and security controls.',
  },
}

export function getEnvironmentConfig(value: string | undefined): EnvironmentConfig {
  const resolvedName = (value ?? 'dev') as EnvironmentName

  if (resolvedName in environmentConfig) {
    return environmentConfig[resolvedName]
  }

  const supportedValues = environmentNames.join(', ')
  throw new Error(`Unsupported env context \"${value}\". Use one of: ${supportedValues}.`)
}