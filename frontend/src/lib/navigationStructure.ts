export type ComplexityLevel = 'simple' | 'intermediate' | 'advanced' | 'expert'
export type NavigationTier = 'core' | 'advanced' | 'super' | 'hyper' | 'ultra' | 'supreme' | 'ascend'

export interface NavigationFeature {
  id: string
  label: string
  path: string
  complexity: ComplexityLevel
  specRef?: string
}

export interface NavigationPlatform {
  id: string
  label: string
  specRef?: string
  features: NavigationFeature[]
}

export interface NavigationCategory {
  id: string
  label: string
  icon?: string
  tier: NavigationTier
  platforms: NavigationPlatform[]
}

export interface BreadcrumbItem {
  label: string
  path?: string
}

export const navigationStructure: NavigationCategory[] = [
  {
    id: 'core-workspaces',
    label: 'Core Workspaces',
    icon: 'Layers',
    tier: 'core',
    platforms: [
      {
        id: 'command-center',
        label: 'Command Center',
        features: [
          { id: 'dashboard', label: 'Dashboard', path: '/', complexity: 'simple' },
          { id: 'projects', label: 'Projects', path: '/projects', complexity: 'simple' },
          { id: 'tasks', label: 'Tasks', path: '/tasks', complexity: 'simple' },
          { id: 'documents', label: 'Documents', path: '/documents', complexity: 'intermediate' },
          { id: 'workflows', label: 'Workflows', path: '/workflows', complexity: 'intermediate' },
        ],
      },
    ],
  },
  {
    id: 'ai-intelligence',
    label: 'AI & Agents',
    icon: 'Brain',
    tier: 'super',
    platforms: [
      {
        id: 'assistant-suite',
        label: 'Assistant Suite',
        features: [
          { id: 'chat', label: 'AI Chat', path: '/chat', complexity: 'simple' },
          { id: 'copilot', label: 'AI Copilot', path: '/ai-copilot', complexity: 'intermediate' },
          { id: 'orchestrator', label: 'Master Orchestrator', path: '/orchestrator', complexity: 'advanced' },
        ],
      },
    ],
  },
  {
    id: 'operations',
    label: 'Operations & Security',
    icon: 'Server',
    tier: 'advanced',
    platforms: [
      {
        id: 'observability-plane',
        label: 'Observability & Audit',
        features: [
          { id: 'monitoring', label: 'Monitoring', path: '/monitoring', complexity: 'intermediate' },
          { id: 'observability', label: 'Observability', path: '/observability', complexity: 'advanced' },
          { id: 'security', label: 'Security', path: '/security', complexity: 'advanced' },
          { id: 'audit', label: 'Audit', path: '/audit', complexity: 'intermediate' },
        ],
      },
    ],
  },
  {
    id: 'integrations-settings',
    label: 'Integrations & Settings',
    icon: 'Settings',
    tier: 'core',
    platforms: [
      {
        id: 'platform-admin',
        label: 'Platform Configuration',
        features: [
          { id: 'integrations', label: 'Integrations', path: '/integrations', complexity: 'simple' },
          { id: 'settings', label: 'Settings', path: '/settings', complexity: 'simple' },
          { id: 'admin', label: 'Admin', path: '/admin', complexity: 'advanced' },
        ],
      },
    ],
  },
]

export function getPlatformBreadcrumb(pathname: string): BreadcrumbItem[] {
  for (const category of navigationStructure) {
    for (const platform of category.platforms) {
      const match = platform.features.find((feature) => feature.path === pathname)
      if (match) {
        return [
          { label: category.label },
          { label: platform.label },
          { label: match.label, path: match.path },
        ]
      }
    }
  }
  return []
}
