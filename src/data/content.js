const GITHUB_URL = 'https://github.com/Unkown-user07'
const EMAIL = 'aguirrejustine25@gmail.com'
const PHONE = '+63 9911392486'
const BIO =
  'Detail-oriented BSIT student at Davao Del Sur State College combining hands-on electrical & solar installation expertise with modern full-stack software development across web, desktop, and mobile.'

export const PROFILE = {
  name: 'Justine Dave V. Aguirre',
  shortName: 'Justine Aguirre',
  handle: '@Unkown-user07',
  githubUser: 'Unkown-user07',
  headline: 'Build it once. Run it forever.',
  subheadline: BIO,
  bio: BIO,
  role: 'Full-Stack Software Developer • EIM-Certified Electrical & Solar Technician',
  roleShort: 'Full-Stack Software Developer • EIM-Certified Electrical & Solar Technician',
  availability: 'Open to full-time roles, freelance builds and contract electrical work',
  location: 'San Vicente, Matanao, Davao del Sur, Philippines',
  locationShort: 'San Vicente, Matanao, Davao del Sur, Philippines',
  github: GITHUB_URL,
  email: `mailto:${EMAIL}`,
  emailAddress: EMAIL,
  phone: PHONE,
  phoneHref: `tel:${PHONE.replace(/[^\d+]/g, '')}`,
  avatar: `${import.meta.env.BASE_URL}picture.jpg`,
  avatarFallback: 'https://github.com/Unkown-user07.png?size=176',
  resume: `${import.meta.env.BASE_URL}justine_Resume_v3.pdf`,
  resumeName: 'Justine_Dave_Aguirre_Resume.pdf',
  // Verified fallbacks, used when the GitHub API is offline or rate-limited.
  stats: { repos: 7, followers: 0, contributions: 31 },
}

/**
 * Social links that have no confirmed URL yet fall back to the GitHub profile
 * so nothing on the page is a dead `#` link.
 */
export const SOCIALS = [
  { id: 'github', label: 'GitHub', href: GITHUB_URL },
  { id: 'linkedin', label: 'LinkedIn', href: null, note: 'Profile coming soon — GitHub for now' },
  { id: 'facebook', label: 'Facebook', href: null, note: 'Profile coming soon — GitHub for now' },
  { id: 'mail', label: 'Email', href: `mailto:${EMAIL}` },
]

export function resolveLink(url, fallback = GITHUB_URL) {
  return typeof url === 'string' && url.trim() && url !== '#' ? url : fallback
}

export const NAV_ITEMS = [
  { id: 'home', label: 'Overview', icon: 'home' },
  { id: 'projects', label: 'Projects', icon: 'folder' },
  { id: 'arcade', label: 'Arcade', icon: 'gamepad' },
  { id: 'experience', label: 'Experience', icon: 'briefcase' },
  { id: 'stack', label: 'Tech Stack', icon: 'layers' },
  { id: 'contact', label: 'Contact', icon: 'mail' },
]

/** ATS-aligned skill groups. Order is the order recruiters read. */
export const STACK_GROUPS = [
  'Frontend & Mobile',
  'Backend & APIs',
  'Databases & Cloud',
  'Electrical, Solar & Diagnostics',
]

export const STACK = [
  { name: 'React', key: 'react', group: 'Frontend & Mobile', level: 'Proficient', useCase: 'Interactive dashboards, this portfolio, component systems' },
  { name: 'Next.js', key: 'next', group: 'Frontend & Mobile', level: 'Working', useCase: 'Routed React apps, SSR layouts, deployed marketing surfaces' },
  { name: 'React Native', key: 'react-native', group: 'Frontend & Mobile', level: 'Working', useCase: 'Cross-platform mobile screens and shared business logic' },
  { name: 'JavaScript', key: 'javascript', group: 'Frontend & Mobile', level: 'Advanced', useCase: 'UI behaviour, real-time stock updates, canvas games' },
  { name: 'Laravel', key: 'laravel', group: 'Backend & APIs', level: 'Advanced', useCase: 'MVC apps, POS backends, billing and inventory flows' },
  { name: 'PHP', key: 'php', group: 'Backend & APIs', level: 'Advanced', useCase: 'POS systems, Blade apps, sessions, MySQL-backed records' },
  { name: 'Express', key: 'express', group: 'Backend & APIs', level: 'Working', useCase: 'REST endpoints, auth middleware, small Node services' },
  { name: 'Python', key: 'python', group: 'Backend & APIs', level: 'Proficient', useCase: 'Scheduling bots, workflow automation, data cleanup scripts' },
  { name: 'Java', key: 'java', group: 'Backend & APIs', level: 'Working', useCase: 'Desktop application coursework and OOP fundamentals' },
  { name: 'MySQL', key: 'mysql', group: 'Databases & Cloud', level: 'Advanced', useCase: 'Relational schemas, joins, transactions for POS and billing' },
  { name: 'PostgreSQL', key: 'postgresql', group: 'Databases & Cloud', level: 'Working', useCase: 'Relational modelling, constraints, Supabase projects' },
  { name: 'SQLite', key: 'sqlite', group: 'Databases & Cloud', level: 'Proficient', useCase: 'Local-first tools, prototypes, embedded app storage' },
  { name: 'Supabase', key: 'supabase', group: 'Databases & Cloud', level: 'Working', useCase: 'Auth, hosted Postgres and quick backend APIs' },
  { name: 'Git & GitHub', key: 'git', group: 'Databases & Cloud', level: 'Proficient', useCase: 'Branching, pull requests, Pages deploys and releases' },
  { name: 'Postman', key: 'postman', group: 'Databases & Cloud', level: 'Proficient', useCase: 'API testing, request collections, endpoint debugging' },
  { name: 'PEC Wiring & Solar', key: 'pec', group: 'Electrical, Solar & Diagnostics', level: 'EIM Certified', useCase: 'PEC-compliant wiring, panel boards, off-grid/hybrid solar' },
  { name: 'Electrical Diagnostics', key: 'diagnostics', group: 'Electrical, Solar & Diagnostics', level: 'EIM Certified', useCase: 'Multimeter fault tracing, load testing and preventive maintenance' },
]

export const PROJECTS = [
  {
    id: 'dssc-feedback',
    repoName: null,
    title: 'DSSC Feedback Consolidator',
    tagline: 'Live campus feedback platform',
    description:
      'A production web platform for Davao Del Sur State College that collects student and campus feedback, groups it by category, and turns the entries into readable reports. It runs live on Render.',
    problem:
      'Student feedback arrived in scattered forms, so staff spent hours copying entries into spreadsheets before any report could be made.',
    impact:
      'Feedback is now submitted in one place, grouped by category automatically, and reported in a single pass — live for the whole campus.',
    features: [
      'Institutional feedback collection with category grouping',
      'Consolidated reports built from live submissions',
      'Deployed and running on Render',
      'Reduces manual spreadsheet cleanup to one pass',
    ],
    tech: ['Python', 'JavaScript', 'Render'],
    category: ['Live Deployment'],
    groups: ['Full-Stack Web'],
    architecture: [
      'Browser client: feedback form, category filters and report views',
      'Application server on Render: request handling, grouping and report generation',
      'Stored feedback entries grouped by category before export',
      'Deploy pipeline: GitHub to Render, served at the live URL',
    ],
    workflow: ['Client', 'Feedback handlers', 'Render', 'Reports'],
    code: `# Consolidate feedback entries by category
def consolidate(entries):
    grouped = {}
    for entry in entries:
        grouped.setdefault(entry.category, []).append(entry)
    return {\n        category: sorted(items, key=lambda e: e.created_at)\n        for category, items in grouped.items()\n    }`,
    repo: null,
    live: 'https://dssc-feedback-consolidator.onrender.com/',
    status: 'Live',
    year: '2026',
    accent: '#EA580C',
    featured: true,
    liveDeployed: true,
    deployHost: 'Render',
  },
  {
    id: 'sk-management',
    repoName: null,
    title: 'SK Management System',
    tagline: 'Live youth governance platform',
    description:
      'A Sangguniang Kabataan management platform for youth governance: events, budget transparency and community records in one dashboard. It runs live on Vercel.',
    problem:
      'SK records lived in paper folders and group chats, so event history, budget spending and resident data were hard to check or share.',
    impact:
      'Events, budgets and community records are now visible in one dashboard, so officials and residents can check the same live data.',
    features: [
      'Event tracking with schedules and status',
      'Budget records with spending transparency',
      'Community and resident records in one place',
      'Deployed and running on Vercel',
    ],
    tech: ['Next.js', 'React', 'Vercel'],
    category: ['Live Deployment'],
    groups: ['Full-Stack Web'],
    architecture: [
      'Client: React views inside a Next.js app with routed pages',
      'Server routes handle event, budget and record actions',
      'Budget and event records read from one shared data source',
      'Deploy pipeline: GitHub to Vercel with preview builds',
    ],
    workflow: ['Client', 'Next.js routes', 'Vercel', 'Records'],
    code: `// Summarise budget use for the transparency view
export function budgetSummary(entries) {
  return entries.reduce(
    (acc, entry) => {
      acc.allocated += Number(entry.allocated) || 0
      acc.spent += Number(entry.spent) || 0
      return acc
    },
    { allocated: 0, spent: 0 },
  )
}`,
    repo: null,
    live: 'https://sk-management-system.vercel.app/',
    status: 'Live',
    year: '2026',
    accent: '#D97706',
    featured: true,
    liveDeployed: true,
    deployHost: 'Vercel',
  },
  {
    id: 'smart-inventory',
    repoName: null,
    title: 'Smart Inventory & POS Management System',
    tagline: 'Solo-built retail POS & stock control',
    description:
      'A solo full-stack point-of-sale and inventory management platform for retail operations. Sales automatically deduct stock in real time, low-stock items raise alerts, products can be filtered by category, and every transaction produces a downloadable sales receipt.',
    problem:
      'Small retailers tracked stock on paper, so sales and remaining stock drifted apart and low-stock items were missed.',
    impact:
      'One sale now updates stock in a single database transaction, so the count stays correct and low-stock items appear before they run out.',
    features: [
      'Solo full-stack build with Laravel, MySQL and JavaScript',
      'Real-time stock deductions on every sale',
      'Automated low-stock alerts and reorder visibility',
      'Category filtering with downloadable sales receipts',
    ],
    tech: ['Laravel', 'MySQL', 'JavaScript'],
    category: ['PHP & Laravel'],
    groups: ['Full-Stack Web', 'POS & Inventory'],
    architecture: [
      'Laravel MVC: controllers for sales/stock, Eloquent models, Blade views',
      'MySQL tables: products, categories, sales, sale_items',
      'Stock deduction runs inside a DB transaction per sale',
      'Receipt rendered from sale_items and exported as a downloadable file',
    ],
    repo: null,
    live: null,
    status: 'Shipped',
    year: '2026',
    accent: '#F97316',
    featured: true,
  },
  {
    id: 'kopi-kalsada',
    repoName: 'kopi-kalsada',
    title: 'Kopi Kalsada POS & Inventory',
    tagline: 'Street-coffee POS & stock control',
    description:
      'A native PHP & MySQL point-of-sale and inventory management system wrapped in a warm Pinoy street-coffee aesthetic. Handles orders, stock deduction, low-stock alerts, daily sales reports, and receipt printing for a small coffee shop.',
    problem:
      'A street-coffee stall took orders by hand, so daily sales were hard to total and stock ran out without warning.',
    impact:
      'Orders, stock deduction and receipt printing now happen in one flow, and daily reports come out with no manual tally.',
    features: [
      'Customer ordering kiosk plus a counter POS view',
      'Real-time stock deduction with low-stock alerts',
      'Daily sales analytics and report exports',
      'Receipt printing and complete order history',
    ],
    tech: ['PHP', 'MySQL', 'POS'],
    category: ['PHP & Laravel'],
    groups: ['Full-Stack Web', 'POS & Inventory'],
    architecture: [
      'Native PHP request handlers with a session-backed cart',
      'MySQL tables: products, orders, order_items, stock_movements',
      'Each order writes line items and decrements stock together',
      'Daily reports aggregate orders by date and category',
    ],
    repo: `${GITHUB_URL}/kopi-kalsada`,
    live: null,
    status: 'Shipped',
    year: '2026',
    accent: '#B45309',
    featured: true,
  },
  {
    id: 'boardinghouse',
    repoName: 'boardinghouse',
    title: 'Boardinghouse Management System',
    tagline: 'Tenants, rooms & billing in one place',
    description:
      'A full-stack tenant, room, and billing management platform. Tracks occupancy, automates monthly invoices, records payments, and gives owners a clear dashboard of who is paid, due, or overdue.',
    problem:
      'A boardinghouse owner tracked rent, rooms and due dates in a notebook, which made overdue payments easy to miss.',
    impact:
      'Monthly invoices generate from active leases and each tenant shows as paid, due or overdue on one dashboard.',
    features: [
      'Tenant and room occupancy tracking',
      'Automated monthly billing and invoices',
      'Payment records with due / overdue status',
      'Owner dashboard with collection summaries',
    ],
    tech: ['Laravel Blade', 'PHP', 'MySQL'],
    category: ['PHP & Laravel'],
    groups: ['Full-Stack Web'],
    architecture: [
      'Laravel Blade MVC with owner and tenant roles',
      'MySQL tables: rooms, tenants, invoices, payments',
      'Monthly invoices generated from active tenant leases',
      'Dashboard aggregates paid, due and overdue balances',
    ],
    repo: `${GITHUB_URL}/boardinghouse`,
    live: null,
    status: 'Shipped',
    year: '2026',
    accent: '#2563EB',
    featured: true,
  },
  {
    id: 'online-bookstore',
    repoName: 'Online-Bookstore',
    title: 'Online Bookstore',
    tagline: 'Catalog, cart & order management',
    description:
      'An e-commerce web application with a browsable catalog, search and category filters, a persistent cart, checkout, and an admin view for managing stock and fulfilling orders.',
    problem:
      'A bookstore had no way to show stock online, so buyers had to ask for availability and orders were written by hand.',
    impact:
      'A searchable catalog, persistent cart and admin stock view let buyers order and staff fulfil from the same data.',
    features: [
      'Searchable catalog with category filters',
      'Persistent cart and checkout flow',
      'Admin stock management and order fulfilment',
      'Blade layouts with reusable components',
    ],
    tech: ['Laravel Blade', 'PHP'],
    category: ['PHP & Laravel'],
    groups: ['Full-Stack Web'],
    architecture: [
      'Laravel Blade storefront with an admin-only management area',
      'MySQL tables: books, categories, carts, orders, order_items',
      'Session cart with server-side validation at checkout',
      'Admin stock updates feed directly into storefront availability',
    ],
    repo: `${GITHUB_URL}/Online-Bookstore`,
    live: null,
    status: 'Shipped',
    year: '2026',
    accent: '#0F766E',
    featured: true,
  },
  {
    id: 'viral-autoposter',
    repoName: null,
    title: 'Viral Autoposter',
    tagline: 'Hands-off social scheduling',
    description:
      'A Python automation utility that schedules and posts social content on a timer. Queues drafts, rotates captions, retries failed uploads, and logs every run so nothing gets posted twice.',
    problem:
      'Posting social content on a fixed schedule meant manual reminders and duplicate posts when a run failed.',
    impact:
      'A queue plus retry log posts on time without double posts, so the schedule runs with no manual nudges.',
    features: [
      'Draft queue with timed publishing',
      'Caption rotation per scheduled post',
      'Retry handling with per-run logs',
      'Config-driven schedules, no manual nudges',
    ],
    tech: ['Python', 'Automation'],
    category: ['Python & Automation'],
    groups: ['Automation'],
    architecture: [
      'Python scheduler with a persistent post queue',
      'Config file defines cadence, captions and target accounts',
      'Retry wrapper logs each run and prevents duplicate posts',
      'Pluggable poster adapter keeps platform logic isolated',
    ],
    repo: null,
    live: null,
    status: 'Automation',
    year: '2025',
    accent: '#3776AB',
    featured: true,
  },
  {
    id: 'zombie-survival',
    repoName: 'zombie-survival',
    title: 'Zombie Survival',
    tagline: 'Browser arcade survival game',
    description:
      'An interactive browser-based arcade survival game built on HTML5 Canvas with a JavaScript game loop, wave-based enemies, collision detection, scoring, and keyboard and touch controls.',
    features: [
      'HTML5 Canvas game loop at 60fps',
      'Wave-based enemy spawning and scaling',
      'Collision detection, scoring and lives',
      'Keyboard and touch controls',
    ],
    problem:
      'A browser game needs smooth input and steady frames on both desktop and phones without any engine or assets.',
    impact:
      'A fixed-step canvas loop, wave scaling and shared touch/keyboard input keep the game playable at 60fps where supported.',
    tech: ['JavaScript', 'HTML5 Canvas'],
    category: ['JavaScript'],
    groups: ['Games'],
    architecture: [
      'requestAnimationFrame game loop with fixed-step updates',
      'Entity arrays for enemies, projectiles and pickups',
      'AABB collision detection with wave-based spawn scaling',
      'Keyboard and touch input mapped to the same actions',
    ],
    repo: `${GITHUB_URL}/zombie-survival`,
    live: null,
    status: 'Shipped',
    year: '2026',
    accent: '#65A30D',
    featured: true,
  },
  {
    id: 'faculty-feedback',
    repoName: null,
    title: 'Faculty Feedback Consolidator',
    tagline: 'Turning forms into reports',
    description:
      'A lightweight HTML tool that consolidates faculty evaluation feedback into readable summaries, cutting a repetitive manual spreadsheet task down to a single pass.',
    features: [
      'One-pass consolidation of evaluation forms',
      'Per-faculty summary generation',
      'Export-ready output for reporting',
      'Replaces repetitive spreadsheet cleanup',
    ],
    tech: ['HTML', 'JavaScript'],
    category: ['JavaScript'],
    repo: null,
    live: null,
    status: 'Tooling',
    year: '2025',
    accent: '#7C3AED',
    featured: false,
  },
  {
    id: 'pms-prototype',
    repoName: null,
    title: 'PMS Prototype',
    tagline: 'Property management, mapped out',
    description:
      'A Laravel Blade prototype for property management: units, tenants, and maintenance requests with a role-aware dashboard.',
    features: [
      'Unit and tenant registry',
      'Maintenance request tracking',
      'Role-aware dashboard views',
      'Blade component system',
    ],
    tech: ['Laravel Blade', 'PHP'],
    category: ['PHP & Laravel'],
    repo: null,
    live: null,
    status: 'Prototype',
    year: '2025',
    accent: '#0EA5E9',
    featured: false,
  },
  {
    id: 'beanhub',
    repoName: null,
    title: 'BeanHub',
    tagline: 'Coffee community & ordering',
    description:
      'A Blade-based coffee hub prototype combining a menu browser with community posts and a simple ordering flow.',
    features: [
      'Menu browsing and product detail',
      'Community post feed',
      'Simple ordering flow',
      'Coffee-themed Blade UI',
    ],
    tech: ['Laravel Blade', 'PHP'],
    category: ['PHP & Laravel'],
    repo: null,
    live: null,
    status: 'Prototype',
    year: '2025',
    accent: '#B45309',
    featured: false,
  },
]

export const FEATURED = PROJECTS.filter((p) => p.featured)

export const PROJECT_FILTERS = ['All', 'PHP & Laravel', 'Python & Automation', 'JavaScript']

export const PROJECT_GROUPS = ['All', 'Live Deployed', 'Full-Stack Web', 'POS & Inventory', 'Automation', 'Games']

export const LIVE_PROJECTS = PROJECTS.filter((project) => project.liveDeployed)

/** Local repo ticker data; live GitHub results replace this when available. */
export const REPOS = [
  { name: 'kopi-kalsada', lang: 'PHP', color: '#777BB4' },
  { name: 'boardinghouse', lang: 'Blade', color: '#F05340' },
  { name: 'Online-Bookstore', lang: 'Blade', color: '#F05340' },
  { name: 'zombie-survival', lang: 'JS', color: '#F7DF1E' },
  { name: 'My-Portfolio', lang: 'HTML', color: '#E34F26' },
  { name: 'viral-autoposter', lang: 'Python', color: '#3776AB' },
  { name: 'smart-inventory-pos', lang: 'PHP', color: '#777BB4' },
  { name: 'PMS-Prototype', lang: 'Blade', color: '#F05340' },
]

export const SERVICES = [
  { title: 'Full-Stack Web Applications', detail: 'Laravel, React, Next.js', icon: 'web' },
  { title: 'Smart POS & Inventory Systems', detail: 'Stock, alerts, receipts', icon: 'scan' },
  { title: 'Cross-Platform Mobile & Desktop Apps', detail: 'React Native, Java', icon: 'mobile' },
  { title: 'Python Workflow & Social Automation', detail: 'Scripts, schedulers, bots', icon: 'terminal' },
  { title: 'Solar Power & Electrical Panel Diagnostics', detail: 'Wiring, panels, meters', icon: 'solar' },
]

export const CREDENTIALS = [
  {
    title: 'BSIT — Davao Del Sur State College',
    detail: 'Bachelor of Science in Information Technology · 2022–Present',
    icon: 'education',
  },
  {
    title: 'Electrical Installation & Maintenance (EIM)',
    detail: 'Certification · Completed 2024',
    icon: 'electrical',
  },
]

export const CREDENTIAL_BADGE = 'BSIT • EIM Certified'

export const TIMELINE = [
  {
    id: 'technician',
    period: '2025 – Present',
    title: 'Electrical & Solar Wiring Technician',
    org: 'Contract · San Vicente, Matanao, Davao del Sur, Philippines',
    kind: 'work',
    summary: 'Hands-on field work on residential and small commercial power systems.',
    duties: [
      'PEC-compliant wiring, conduit runs and circuit labeling',
      'Panel board assembly, breaker sizing and load distribution',
      'Off-grid and hybrid solar setups: panels, inverters, batteries and protection',
      'Multimeter diagnostics and fault tracing on electrical and solar systems',
    ],
  },
  {
    id: 'bsit',
    period: '2022 – Present',
    title: 'BS Information Technology',
    org: 'Davao Del Sur State College',
    kind: 'education',
    summary: 'Bachelor’s degree focused on software engineering and information systems.',
    duties: [
      'Web and desktop application development coursework',
      'Database design, normalization and SQL query practice',
      'Systems analysis, documentation and capstone development',
      'Team projects shipped with Git and peer review',
    ],
  },
  {
    id: 'eim',
    period: 'Completed 2024',
    title: 'Electrical Installation & Maintenance (EIM)',
    org: 'Certification',
    kind: 'certification',
    summary: 'Certified training in safe electrical installation and maintenance practice.',
    duties: [
      'Wiring methods, grounding and PEC code compliance',
      'Panel boards, protective devices and circuit testing',
      'Tool handling, lockout safety and worksite protocol',
      'Preventive maintenance and fault diagnosis',
    ],
  },
]

export const BUILD_LOG = [
  {
    title: 'Electrical & Solar Wiring Technician',
    when: '2025–Present',
    description:
      'Contract electrical & solar wiring work in San Vicente, Matanao, Davao del Sur: PEC-compliant wiring, panel board assembly, off-grid and hybrid solar setups, and multimeter diagnostics.',
    tags: ['Electrical', 'Solar'],
    color: 'bg-amber-500',
  },
  {
    title: 'Smart Inventory & POS',
    when: 'Shipped',
    description: 'Solo Laravel, MySQL and JavaScript build with real-time stock deductions and receipt exports.',
    tags: ['Laravel', 'MySQL'],
    color: 'bg-accent',
  },
  {
    title: 'Kopi Kalsada POS',
    when: 'Shipped',
    description: 'Native PHP + MySQL POS with ordering kiosk, stock alerts and daily sales reports.',
    tags: ['PHP', 'MySQL'],
    color: 'bg-orange-600',
  },
  {
    title: 'Boardinghouse Portal',
    when: 'Shipped',
    description: 'Tenant, room, and billing management with automated monthly invoices.',
    tags: ['Laravel', 'MySQL'],
    color: 'bg-blue-500',
  },
  {
    title: 'Online Bookstore',
    when: 'Shipped',
    description: 'Laravel e-commerce catalog with cart, checkout and order fulfilment.',
    tags: ['Blade', 'PHP'],
    color: 'bg-teal-600',
  },
  {
    title: 'Viral Autoposter',
    when: 'Automation',
    description: 'Python scheduler that queues and posts content on a timer without manual nudges.',
    tags: ['Python'],
    color: 'bg-emerald-500',
  },
  {
    title: 'Zombie Survival',
    when: 'Shipped',
    description: 'HTML5 Canvas arcade survival game with wave enemies and touch controls.',
    tags: ['JavaScript'],
    color: 'bg-lime-600',
  },
]

export const POLAROIDS = [
  { title: 'Coding', caption: 'Clean, boring, working code', rotate: -9, tint: '#FDBA74' },
  { title: 'System Design', caption: 'Model the data before the UI', rotate: 1, tint: '#93C5FD' },
  { title: 'Shipping Projects', caption: 'Deployed, used, iterated', rotate: 10, tint: '#86EFAC' },
]

export const ABOUT_INTRO = BIO

/** Deterministic fallback contribution grid: 20 weeks x 7 days. */
const CONTRIB_SEED = [
  0, 1, 2, 0, 3, 1, 0, 2, 4, 1, 0, 0, 3, 2, 1, 0, 2, 1, 3, 0, 1, 4, 2, 0, 0, 3, 1, 2, 1, 0, 2, 1, 0, 4, 2, 1,
  0, 1, 3, 2, 0, 1, 2, 0, 3, 1, 2, 0, 0, 1, 4, 2, 1, 0, 2, 3, 1, 0, 2, 1, 0, 1, 3, 2, 1, 0, 0, 2, 1, 3, 0, 2,
  4, 1, 0, 2, 1, 3, 0, 1, 2, 0, 3, 1, 0, 2, 1, 0, 3, 2, 1, 0, 1, 4, 2, 0, 1, 3, 2, 1, 0, 2, 1, 0, 3, 1, 2, 4,
  0, 1, 2, 0, 3, 1, 2, 0, 1, 0, 2, 3, 1, 0, 2, 1, 4, 0, 1, 2, 0, 1, 3, 2, 0, 1, 2, 0, 3, 1, 0, 2, 1, 3, 0, 1,
  2, 0, 4, 1,
]

export const CONTRIBUTIONS = Array.from({ length: 7 }, (_, row) =>
  Array.from({ length: 20 }, (_, col) => CONTRIB_SEED[(col * 7 + row) % CONTRIB_SEED.length]),
)
