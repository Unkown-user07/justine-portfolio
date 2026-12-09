const GITHUB_URL = 'https://github.com/Unkown-user07'
const EMAIL = 'aguirrejustine36@gmail.com'

export const PROFILE = {
  name: 'Justine Aguirre',
  handle: '@Unkown-user07',
  githubUser: 'Unkown-user07',
  headline: 'Build it once. Run it forever.',
  subheadline:
    'Full-stack web developer & automation builder creating practical POS systems, Laravel web apps, and Python tools.',
  role: 'Full-Stack Developer & Systems Builder',
  location: 'Philippines',
  github: GITHUB_URL,
  email: `mailto:${EMAIL}`,
  emailAddress: EMAIL,
  avatar: `${import.meta.env.BASE_URL}avatar.jpg`,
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
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'projects', label: 'Projects', icon: 'folder' },
  { id: 'github', label: 'GitHub', icon: 'github' },
  { id: 'stack', label: 'Tech Stack', icon: 'layers' },
  { id: 'about', label: 'About', icon: 'user' },
  { id: 'contact', label: 'Contact', icon: 'mail' },
]

export const STACK = [
  { name: 'PHP', key: 'php' },
  { name: 'Laravel / Blade', key: 'laravel' },
  { name: 'MySQL', key: 'mysql' },
  { name: 'Python', key: 'python' },
  { name: 'JavaScript', key: 'javascript' },
  { name: 'HTML5 & CSS3', key: 'html' },
  { name: 'Git & GitHub', key: 'git' },
]

export const PROJECTS = [
  {
    id: 'kopi-kalsada',
    repoName: 'kopi-kalsada',
    title: 'Kopi Kalsada POS & Inventory',
    tagline: 'Street-coffee POS & stock control',
    description:
      'A native PHP & MySQL point-of-sale and inventory management system wrapped in a warm Pinoy street-coffee aesthetic. Handles orders, stock deduction, low-stock alerts, daily sales reports, and receipt printing for a small coffee shop.',
    features: [
      'Customer ordering kiosk plus a counter POS view',
      'Real-time stock deduction with low-stock alerts',
      'Daily sales analytics and report exports',
      'Receipt printing and complete order history',
    ],
    tech: ['PHP', 'MySQL', 'POS'],
    category: ['PHP & Laravel'],
    repo: `${GITHUB_URL}/kopi-kalsada`,
    live: null,
    status: 'Shipped',
    year: '2026',
    accent: '#F97316',
    featured: true,
  },
  {
    id: 'boardinghouse',
    repoName: 'boardinghouse',
    title: 'Boardinghouse Management System',
    tagline: 'Tenants, rooms & billing in one place',
    description:
      'A full-stack tenant, room, and billing management platform. Tracks occupancy, automates monthly invoices, records payments, and gives owners a clear dashboard of who is paid, due, or overdue.',
    features: [
      'Tenant and room occupancy tracking',
      'Automated monthly billing and invoices',
      'Payment records with due / overdue status',
      'Owner dashboard with collection summaries',
    ],
    tech: ['Laravel Blade', 'PHP', 'MySQL'],
    category: ['PHP & Laravel'],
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
    features: [
      'Searchable catalog with category filters',
      'Persistent cart and checkout flow',
      'Admin stock management and order fulfilment',
      'Blade layouts with reusable components',
    ],
    tech: ['Laravel Blade', 'PHP'],
    category: ['PHP & Laravel'],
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
    features: [
      'Draft queue with timed publishing',
      'Caption rotation per scheduled post',
      'Retry handling with per-run logs',
      'Config-driven schedules, no manual nudges',
    ],
    tech: ['Python', 'Automation'],
    category: ['Python & Automation'],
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
    tech: ['JavaScript', 'HTML5 Canvas'],
    category: ['JavaScript'],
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
  {
    id: 'my-portfolio',
    repoName: 'My-Portfolio',
    title: 'My-Portfolio',
    tagline: 'The animated Bento portfolio',
    description:
      'The earlier public version of this portfolio: a responsive, animation-first personal site used as the base for this Bento dashboard rebuild.',
    features: [
      'Responsive personal site layout',
      'Custom CSS and JavaScript interactions',
      'Public project showcase',
      'Foundation for this React rebuild',
    ],
    tech: ['HTML', 'CSS', 'JavaScript'],
    category: ['JavaScript'],
    repo: `${GITHUB_URL}/My-Portfolio`,
    live: null,
    status: 'Shipped',
    year: '2025',
    accent: '#F59E0B',
    featured: false,
  },
]

export const FEATURED = PROJECTS.filter((p) => p.featured)

export const PROJECT_FILTERS = ['All', 'PHP & Laravel', 'Python & Automation', 'JavaScript']

/** Local repo ticker data; live GitHub results replace this when available. */
export const REPOS = [
  { name: 'kopi-kalsada', lang: 'PHP', color: '#777BB4' },
  { name: 'boardinghouse', lang: 'Blade', color: '#F05340' },
  { name: 'Online-Bookstore', lang: 'Blade', color: '#F05340' },
  { name: 'zombie-survival', lang: 'JS', color: '#F7DF1E' },
  { name: 'viral-autoposter', lang: 'Python', color: '#3776AB' },
  { name: 'faculty-feedback-consolidator', lang: 'HTML', color: '#E34F26' },
  { name: 'My-Portfolio', lang: 'HTML', color: '#E34F26' },
  { name: 'PMS-Prototype', lang: 'Blade', color: '#F05340' },
]

export const SERVICES = [
  { title: 'POS & Inventory Systems', detail: 'Sales, stock, receipts', icon: 'scan' },
  { title: 'Laravel Web Applications', detail: 'Auth, dashboards, CRUD', icon: 'layers' },
  { title: 'Python Workflow Automation', detail: 'Scripts, schedulers, bots', icon: 'terminal' },
  { title: 'Management & Booking Portals', detail: 'Tenants, rooms, billing', icon: 'building' },
  { title: 'Interactive Web & Game Apps', detail: 'Canvas, motion, play', icon: 'gamepad' },
]

export const BUILD_LOG = [
  {
    title: 'Kopi Kalsada POS',
    when: 'Shipped',
    description: 'Native PHP + MySQL POS with real-time stock deduction and daily sales reports.',
    tags: ['PHP', 'MySQL'],
    color: 'bg-accent',
  },
  {
    title: 'Boardinghouse Portal',
    when: 'Shipped',
    description: 'Tenant, room, and billing management with automated monthly invoices.',
    tags: ['Laravel', 'MySQL'],
    color: 'bg-blue-500',
  },
  {
    title: 'Viral Autoposter',
    when: 'Automation',
    description: 'Python scheduler that queues and posts content on a timer without manual nudges.',
    tags: ['Python'],
    color: 'bg-emerald-500',
  },
  {
    title: 'Faculty Feedback Consolidator',
    when: 'Tooling',
    description: 'Consolidated evaluation forms into readable summaries in a single pass.',
    tags: ['HTML', 'JS'],
    color: 'bg-violet-500',
  },
  {
    title: 'PMS Prototype & BeanHub',
    when: 'In progress',
    description: 'Blade prototypes exploring property management and coffee community ordering.',
    tags: ['Blade', 'PHP'],
    color: 'bg-amber-500',
  },
]

export const POLAROIDS = [
  { title: 'Coding', caption: 'Clean, boring, working code', rotate: -9, tint: '#FDBA74' },
  { title: 'System Design', caption: 'Model the data before the UI', rotate: 1, tint: '#93C5FD' },
  { title: 'Shipping Projects', caption: 'Deployed, used, iterated', rotate: 10, tint: '#86EFAC' },
]

export const ABOUT_INTRO =
  'I build software that earns its place in a business — a POS that balances the drawer, a portal that stops rent from being forgotten, a script that saves an hour every day.'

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
