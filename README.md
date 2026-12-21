# TechShoulders

An "IMDb for tech pioneers" with an explorable "shoulders" graph that shows how people, works, and institutions connect across computing history.

## Why it exists

To make it easy (and fun) to:

- Discover the people behind foundational tech
- Understand lineage: what influenced what
- Browse like a collectible card set ("Pokémon cards" vibe), but grounded in factual credits

## Core concepts

TechShoulders has three primary node types:

### People

The "stars" — e.g., Linus Torvalds. Each person has a card-style summary + a deeper profile page.

### Works

The "credits" — projects, papers, standards, languages, books — e.g., Linux kernel, Git.

### Institutions

Context nodes — universities, companies, labs, standards bodies — e.g., University of Helsinki, OSDL.

## Graph model ("who stands on whose shoulders")

The graph is the differentiator. We model two categories of edges:

- **Influence edges (strong):** the default "shoulders" layer (e.g., person created work, work built on work)
- **Affiliation edges (weak/context):** employment/education/founding/where-work-happened — useful context, but toggleable so they don't muddy "influence"

Default graph view shows influence only. Users can toggle institutions/affiliations on.

## User experience

- Browse nodes (people/works/institutions) as cards
- Click into a node for a profile page
- Explore the graph and discover upstream/downstream relationships
- Over time: packs/collections ("UNIX & Systems pack"), learning paths, "related nodes"

## Content approach

All content is stored in the repo (content-as-code):

- Each node is a Markdown/MDX file with structured frontmatter
- Edges live as JSON files in the repo
- Images come from Wikimedia Commons, including license/attribution fields displayed on the site

## Tech stack

- **Framework:** Astro (static output)
- **Package manager:** pnpm
- **Hosting:** Cloudflare Workers Static Assets
- **Graph visualization:** Cytoscape.js (React island)
- **Architecture:**
  - Content collections + schema validation
  - Build-time indexes for search/graph data
  - Minimal JS by default; islands only for interactive components

## Getting started

```bash
# Install dependencies
pnpm install --frozen-lockfile

# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

## Deployment

Workers Builds serves `dist/` as static assets on `techshoulders-web`.
Use the repository root as the build directory. Read Node from
`.node-version` and pnpm from `package.json` (`packageManager`). Leave
`NODE_VERSION` and `PNPM_VERSION` unset.

| Setting               | Value                                  |
| --------------------- | -------------------------------------- |
| Production branch     | `main`                                 |
| Build command         | `pnpm build`                           |
| Deploy command        | `sh scripts/publish-worker.sh deploy`  |
| Non-production builds | Enabled                                |
| Version command       | `sh scripts/publish-worker.sh preview` |

Push a branch to get an isolated Worker Preview. Merge into `main` to
release. The wrapper checks the branch before invoking the pinned Wrangler
version. A build hook rejects direct publishes. To validate the generated
assets locally, run `pnpm build` followed by `sh scripts/publish-worker.sh dry-run`.
Preview and production `workers.dev` URLs send `X-Robots-Tag: noindex`.

Keep both `techshoulders.kihlbergwallstrom.com` and `techshoulders.simonwallstrom.se`
active. The first is the canonical site. The two nested `www` hostnames are
Worker custom domains for TLS. Configure a Cloudflare Single Redirect in
each zone from the exact `www` hostname to its matching non-`www` HTTPS
hostname with a 301, preserving the path and query string.

For the initial cutover, test the branch preview before releasing the
custom domains from Pages. Deploy from `main`, then confirm TLS, redirects,
the homepage and a real 404 response before retiring the Pages project.

## Project structure

```
src/
├── content.config.ts  # Collection schemas and loaders
├── content/           # Content collections
│   ├── people/        # Person profiles (MDX)
│   ├── works/         # Project/tool entries (MDX)
│   ├── institutions/  # University/lab/org entries (MDX)
│   └── packs/         # Curated learning paths (MDX)
├── components/        # Reusable components (Astro + React)
├── layouts/           # Page layouts
├── lib/               # Data loading utilities
└── pages/             # Route pages
    ├── index.astro
    ├── browse.astro
    ├── graph.astro      # Interactive influence graph
    ├── people/
    ├── works/
    ├── institutions/
    └── node/[id].astro  # Unified node renderer
```

## Current content

The seed content includes:

- **Person:** Linus Torvalds
- **Works:** Linux kernel, Git
- **Institutions:** University of Helsinki, Open Source Development Labs
- **Edges:** Influence (created) and affiliation (studied at, fellow at) relationships

All nodes include Wikimedia Commons images with proper license attribution.

## Features

- **Browse:** Search and filter nodes by type, domain, and era
- **Graph:** Interactive influence visualization with Cytoscape.js
  - Toggle between "Influence only" and "Include affiliations"
  - Click nodes to navigate to detail pages
  - Color-coded by node type
- **Node pages:** Detailed profiles with related items and external links
- **Packs:** Curated learning paths that guide you through related concepts
- **RSS Feed:** Subscribe at `/rss.xml` for content updates
- **SEO Optimized:** Sitemap, Open Graph tags, meta descriptions

## Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on:

- Adding new people, works, or institutions
- Creating edges (relationships)
- Content quality standards
- Image attribution requirements

### PR Templates

When creating a pull request, use the appropriate template:

- **Add Person:** For new tech pioneer profiles
- **Add Work:** For projects, tools, papers
- **Add Institution:** For universities, labs, companies
- **Add Edges:** For relationship data

### CI Validation

All PRs are automatically validated for:

- **Schema compliance:** Required fields present, correct types
- **Edge integrity:** Referenced nodes must exist
- **Image attribution:** Complete source/license/author when images present
- **JSON syntax:** Valid edge files

```bash
# Run all CI checks locally
pnpm run ci
```

## Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm preview      # Preview production build
pnpm validate     # Validate content schemas and edges
pnpm typecheck    # TypeScript type checking
pnpm lint         # ESLint code quality
pnpm format:check # Check code formatting
pnpm check-links  # Validate internal links and sources
pnpm run ci       # Run all checks, worker guard tests and build

# Content CLI tools
pnpm new:person <slug>       # Create a new person (e.g., pnpm new:person ada-lovelace)
pnpm new:work <slug>         # Create a new work (e.g., pnpm new:work analytical-engine)
pnpm new:institution <slug>  # Create a new institution (e.g., pnpm new:institution bell-labs)
```

## Analytics

To enable analytics, uncomment your preferred provider in `src/layouts/BaseLayout.astro`:

```html
<!-- Cloudflare Web Analytics -->
<script
  defer
  src="https://static.cloudflareinsights.com/beacon.min.js"
  data-cf-beacon='{"token": "YOUR_TOKEN"}'
></script>

<!-- Or Plausible Analytics -->
<script defer data-domain="techshoulders.com" src="https://plausible.io/js/script.js"></script>
```
