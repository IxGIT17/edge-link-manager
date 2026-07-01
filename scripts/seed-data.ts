/** Shared seed dataset (30+ realistic links). Used by seed.ts. */
export interface SeedLink {
  title: string
  url: string
  description: string
  category: string
  pinned: boolean
  /** minutes ago the link was last accessed (null = never) */
  accessedMinutesAgo: number | null
}

export const SEED_LINKS: SeedLink[] = [
  // --- Recently accessed (from image) ---
  { title: 'Vercel Dashboard', url: 'https://vercel.com', description: 'Deployments, domains and edge analytics for all projects.', category: 'Infrastructure', pinned: false, accessedMinutesAgo: 2 },
  { title: 'GitHub Repository', url: 'https://github.com', description: 'Source control, pull requests and CI workflows.', category: 'Development', pinned: false, accessedMinutesAgo: 15 },
  { title: 'Linear Issues', url: 'https://linear.app', description: 'Issue tracking and sprint planning for the team.', category: 'Productivity', pinned: false, accessedMinutesAgo: 60 },
  { title: 'Cloudflare Workers', url: 'https://dash.cloudflare.com', description: 'Edge functions, DNS and CDN configuration.', category: 'Infrastructure', pinned: false, accessedMinutesAgo: 120 },
  { title: 'Supabase Project', url: 'https://app.supabase.com', description: 'Postgres database, auth and storage backend.', category: 'Database', pinned: false, accessedMinutesAgo: 180 },
  { title: 'Notion Workspace', url: 'https://notion.so', description: 'Team docs, specs and knowledge base.', category: 'Documentation', pinned: false, accessedMinutesAgo: 300 },

  // --- Pinned (from image) ---
  { title: 'Production Server', url: 'https://prod.server.com', description: 'Primary production application server console.', category: 'Infrastructure', pinned: true, accessedMinutesAgo: 8 },
  { title: 'Database Console', url: 'https://db.console.com', description: 'Managed database administration and query console.', category: 'Database', pinned: true, accessedMinutesAgo: 25 },
  { title: 'Analytics Dashboard', url: 'https://analytics.google.com', description: 'Traffic, conversions and realtime user analytics.', category: 'Analytics', pinned: true, accessedMinutesAgo: 45 },
  { title: 'Stripe Dashboard', url: 'https://dashboard.stripe.com', description: 'Payments, subscriptions and revenue reporting.', category: 'Finance', pinned: true, accessedMinutesAgo: 90 },
  { title: 'Sentry Errors', url: 'https://sentry.io', description: 'Error tracking and performance monitoring.', category: 'Monitoring', pinned: true, accessedMinutesAgo: 130 },
  { title: 'AWS Console', url: 'https://console.aws.amazon.com', description: 'Cloud infrastructure, S3, EC2 and IAM.', category: 'Infrastructure', pinned: true, accessedMinutesAgo: 200 },

  // --- Additional realistic links across categories ---
  { title: 'Turso Dashboard', url: 'https://turso.tech', description: 'Edge SQLite databases and replication regions.', category: 'Database', pinned: false, accessedMinutesAgo: 12 },
  { title: 'Figma Designs', url: 'https://figma.com', description: 'UI design files and component library.', category: 'Design', pinned: false, accessedMinutesAgo: 240 },
  { title: 'Nuxt Documentation', url: 'https://nuxt.com/docs', description: 'Framework guides, API reference and modules.', category: 'Documentation', pinned: false, accessedMinutesAgo: 35 },
  { title: 'Tailwind CSS Docs', url: 'https://tailwindcss.com/docs', description: 'Utility-first CSS framework reference.', category: 'Documentation', pinned: false, accessedMinutesAgo: 70 },
  { title: 'MDN Web Docs', url: 'https://developer.mozilla.org', description: 'Web platform documentation and references.', category: 'Documentation', pinned: false, accessedMinutesAgo: 400 },
  { title: 'Datadog Monitoring', url: 'https://app.datadoghq.com', description: 'Infrastructure metrics, logs and APM.', category: 'Monitoring', pinned: false, accessedMinutesAgo: 55 },
  { title: 'PostHog Analytics', url: 'https://app.posthog.com', description: 'Product analytics and feature flags.', category: 'Analytics', pinned: false, accessedMinutesAgo: 160 },
  { title: 'Railway Deployments', url: 'https://railway.app', description: 'Container hosting and managed services.', category: 'Infrastructure', pinned: false, accessedMinutesAgo: 500 },
  { title: 'Fly.io Apps', url: 'https://fly.io/dashboard', description: 'Global app deployment on the edge.', category: 'Infrastructure', pinned: false, accessedMinutesAgo: 620 },
  { title: 'PlanetScale DB', url: 'https://app.planetscale.com', description: 'Serverless MySQL with branching.', category: 'Database', pinned: false, accessedMinutesAgo: 720 },
  { title: 'Neon Postgres', url: 'https://console.neon.tech', description: 'Serverless Postgres with autoscaling.', category: 'Database', pinned: false, accessedMinutesAgo: 800 },
  { title: 'Grafana Dashboards', url: 'https://grafana.com', description: 'Observability and metric visualization.', category: 'Monitoring', pinned: false, accessedMinutesAgo: 95 },
  { title: 'Slack Workspace', url: 'https://slack.com', description: 'Team communication and channels.', category: 'Productivity', pinned: false, accessedMinutesAgo: 5 },
  { title: 'Jira Board', url: 'https://atlassian.net', description: 'Agile project tracking and boards.', category: 'Productivity', pinned: false, accessedMinutesAgo: 340 },
  { title: 'OpenAI Platform', url: 'https://platform.openai.com', description: 'API keys, usage and model playground.', category: 'Development', pinned: false, accessedMinutesAgo: 22 },
  { title: 'Anthropic Console', url: 'https://console.anthropic.com', description: 'Claude API keys, usage and workbench.', category: 'Development', pinned: false, accessedMinutesAgo: 18 },
  { title: 'npm Registry', url: 'https://npmjs.com', description: 'JavaScript package registry and publishing.', category: 'Development', pinned: false, accessedMinutesAgo: 110 },
  { title: 'Docker Hub', url: 'https://hub.docker.com', description: 'Container image registry.', category: 'Development', pinned: false, accessedMinutesAgo: 900 },
  { title: 'Sentry Releases', url: 'https://sentry.io/releases', description: 'Release health and regression tracking.', category: 'Monitoring', pinned: false, accessedMinutesAgo: 1200 },
  { title: 'Cloudflare Analytics', url: 'https://dash.cloudflare.com/analytics', description: 'Edge traffic and cache analytics.', category: 'Analytics', pinned: false, accessedMinutesAgo: 260 },
  { title: 'Google Search Console', url: 'https://search.google.com/search-console', description: 'SEO performance and indexing.', category: 'Analytics', pinned: false, accessedMinutesAgo: 1500 },
  { title: 'Vercel Analytics', url: 'https://vercel.com/analytics', description: 'Web vitals and audience insights.', category: 'Analytics', pinned: false, accessedMinutesAgo: 48 },
]
