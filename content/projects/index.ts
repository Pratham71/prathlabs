export type Status = "active" | "building" | "shipped";

export type Project = {
  slug: string;
  title: string; // man page name, e.g. HOMELAB
  section: number; // man section: 1 = user command, 7 = misc/overview
  name: string;
  status: Status;
  lang: string;
  summary: string;
  repo: string;
  stack: string[];
  // First image is the cover (shown in the cursor on the home page). Files live in public/projects.
  images: { src: string; alt: string; caption: string; width: number; height: number }[];

  // Optional man-page sections; a project with none of them renders as before. Everything here is
  // copied verbatim from the project's README or counted from its repo, never estimated.
  // SYNOPSIS: how to install or start it, one tab per route (each line gets a `$` prompt).
  install?: { tabs: { label: string; lines: string[] }[]; note?: string }; // note: `backticks` become code
  // VERSIONS: fixed facts beside the live GitHub numbers (lib/repo.ts). Name the source in a comment.
  facts?: { label: string; value: number | string; note?: string }[];
  // FIGURES drawn in text (an ASCII diagram from the README), after the images.
  diagrams?: { text: string; alt: string; caption: string }[];
  // SEE ALSO, next to source(1).
  links?: { label: string; href: string }[];
};

const gh = (repo: string, path: string) => `https://github.com/Pratham71/${repo}/${path}`;

// Order = order on the home page. Body copy lives in <slug>.mdx.
export const projects: Project[] = [
  {
    slug: "kleene-star",
    title: "KLEENE-STAR",
    section: 1,
    name: "kleene-star",
    status: "shipped",
    lang: "Rust",
    summary: "a small language for automata theory",
    repo: "https://github.com/Pratham71/kleene-star",
    stack: ["Rust", "rustyline", "tower-lsp-server", "tokio", "Graphviz"],
    images: [
      { src: "/projects/kleene-star-trace.webp", alt: "kstar tracing a DFA called Div3 on the word 1001: a table of steps with the symbol read and the from and to states, beside the three-state diagram r0, r1, r2, ending in Result: ACCEPTED, ended in accepting state r0", caption: "trace: every step of div3 on 1001", width: 960, height: 480 },
      { src: "/projects/kleene-star-draw.webp", alt: "The source of a DFA called Div3, one transition per line, beside the state diagram draw makes from it: states r0, r1 and r2 with a start arrow, r0 double-ringed as accepting, labelled edges and self-loops", caption: "draw: the text on the left, its diagram on the right", width: 960, height: 480 },
      { src: "/projects/kleene-star-demo.webp", alt: "Four lines turning the regular expression /(ab)*/ into an eps-NFA, a DFA and a minimal DFA, shown at the last stage: a minimal DFA with 3 states over {a, b}", caption: "regex to minimal dfa in four lines", width: 960, height: 440 },
    ],
    // README, "Install" (the Windows installer, kstar-setup-x64.exe, is the recommended route there)
    install: {
      tabs: [
        { label: "windows", lines: ["irm https://raw.githubusercontent.com/Pratham71/kleene-star/main/install.ps1 | iex"] },
        { label: "linux, macos", lines: ["curl -fsSL https://raw.githubusercontent.com/Pratham71/kleene-star/main/install.sh | sh"] },
        { label: "source", lines: ["cargo install --path . --locked"] },
      ],
      note: "then open a new terminal and run `kstar version`. on windows the installer, `kstar-setup-x64.exe` from the latest release, is the recommended way; `source` runs in a clone of the repository.",
    },
    // counted from the repo tree (main, Dec 2026): top-level tests/golden/*.kstar and examples/*.kstar;
    // tutorial chapters and std modules from the README; codes are the ## E/W headings of docs/errors.md
    facts: [
      { label: "golden tests", value: 190, note: "programs" },
      { label: "examples", value: 32, note: "programs" },
      { label: "tutorial", value: 9, note: "chapters" },
      { label: "error codes", value: 80, note: "74 errors, 6 warnings" },
      { label: "std library", value: 15, note: "modules" },
    ],
    links: [
      { label: "releases(7)", href: gh("kleene-star", "releases") },
      { label: "tutorial(7)", href: gh("kleene-star", "blob/main/docs/tutorial/01-dfa.md") },
      { label: "errors(7)", href: gh("kleene-star", "blob/main/docs/errors.md") },
      { label: "changelog(7)", href: gh("kleene-star", "blob/main/CHANGELOG.md") },
    ],
  },
  {
    slug: "homelab",
    title: "HOMELAB",
    section: 7,
    name: "homelab-infrastructure",
    status: "active",
    lang: "Shell",
    summary: "multi-node self-hosted stack",
    repo: "https://github.com/Pratham71/homelab-infrastructure",
    stack: ["Docker", "Debian", "Tailscale", "Coolify", "Homepage", "Dozzle", "Uptime Kuma", "Grafana", "Prometheus", "n8n"],
    images: [
      { src: "/projects/homelab-dashboard.webp", alt: "Homepage dashboard listing the lab's services with response times", caption: "homepage: every service, one screen", width: 1400, height: 467 },
      { src: "/projects/homelab-logs.webp", alt: "Dozzle showing both hosts and their running containers", caption: "dozzle: 2 hosts, 8 containers", width: 1400, height: 665 },
      { src: "/projects/homelab-uptime.webp", alt: "Uptime Kuma monitor for the home server", caption: "uptime kuma: the pi watches the server", width: 1289, height: 789 },
    ],
    // README, "Services Deployed": 7 on the main server (Open WebUI, n8n, Portainer, Netdata, Homepage,
    // Dozzle, Watchtower) and 2 on the Pi (Uptime Kuma, Dozzle Agent); hosts from "System Architecture"
    facts: [
      { label: "hosts", value: 2, note: "server, pi" },
      { label: "services", value: 9, note: "7 server, 2 pi" },
    ],
    // README, "Architecture Diagram", verbatim
    diagrams: [
      {
        caption: "architecture: the pi watches, the server works",
        alt: "Architecture diagram: a client (laptop or phone) reaches the Raspberry Pi control node over secure remote access. The Pi runs Uptime Kuma, a Dozzle agent and Wake-on-LAN, and points to the Debian main server, which runs Open WebUI (AI), n8n (automation), Portainer (management), Netdata (monitoring), Homepage (dashboard), Dozzle (logs) and Watchtower (updates).",
        text: `Client (Laptop / Phone)
        │
 Secure Remote Access
        │
 Raspberry Pi (Control Node)
 ├── Uptime Kuma
 ├── Dozzle Agent
 └── Wake-on-LAN
        │
        ▼
 Debian Main Server
 ├── Open WebUI (AI)
 ├── n8n (Automation)
 ├── Portainer (Management)
 ├── Netdata (Monitoring)
 ├── Homepage (Dashboard)
 ├── Dozzle (Logs)
 └── Watchtower (Updates)`,
      },
    ],
  },
  {
    slug: "vessel",
    title: "VESSEL",
    section: 1,
    name: "Vessel",
    status: "shipped",
    lang: "Java",
    summary: "minimal interactive java notebook",
    repo: "https://github.com/Pratham71/Vessel",
    stack: ["Java", "JavaFX", "JShell", "Maven"],
    images: [
      { src: "/projects/vessel-notebook.webp", alt: "Vessel notebook window with a Java cell ready to run", caption: "a cell, a run button, output below", width: 1248, height: 849 },
    ],
    // counted from the repo tree: src/main/java/**/*.java and src/main/resources/*.fxml
    facts: [
      { label: "java sources", value: 14, note: "files" },
      { label: "javafx layouts", value: 3, note: "fxml" },
    ],
  },
  {
    slug: "infirmary",
    title: "INFIRMARY",
    section: 1,
    name: "medical-appointment-system",
    status: "shipped",
    lang: "Python",
    summary: "college infirmary booking and records",
    repo: "https://github.com/Pratham71/medical-appointment-system",
    stack: ["FastAPI", "MySQL", "raw SQL", "JWT", "Next.js", "TypeScript", "Tailwind"],
    images: [],
    // README, "Setup": the one-command setup, then the two servers (each in its own terminal)
    install: {
      tabs: [
        { label: "1 setup", lines: ["python setup.py"] },
        { label: "2 backend", lines: ["uv run uvicorn app.backend.app.main:app --host 0.0.0.0 --port 8000"] },
        { label: "3 frontend", lines: ["cd app/frontend && npm run dev -- -H 0.0.0.0"] },
      ],
      note: "needs Python 3.12+, uv, Node.js 18+ and MySQL 8+. `setup.py` installs the backend and frontend dependencies, creates the database, applies the schema, seeds it and writes the `.env` file; it asks for the MySQL credentials.",
    },
    // README: rows of "System Roles"; the endpoints listed under "API Routes" (4 auth, 6 appointments,
    // 5 students, 9 doctors, 3 reports, 2 certificates, 1 emergency, 5 staff, 13 admin); views and
    // triggers named under "Database Design"
    facts: [
      { label: "roles", value: 7 },
      { label: "api routes", value: 48 },
      { label: "sql views", value: 5 },
      { label: "triggers", value: 2 },
    ],
    // README, "Backend Architecture", verbatim
    diagrams: [
      {
        caption: "four layers, raw sql at the bottom",
        alt: "Backend layers, left to right: routes, then services, then repositories, then queries, then MySQL.",
        text: "routes  ->  services  ->  repositories  ->  queries  ->  MySQL",
      },
    ],
    links: [{ label: "releases(7)", href: gh("medical-appointment-system", "releases") }],
  },
  {
    slug: "ytdl",
    title: "YTDL",
    section: 1,
    name: "yt-downloader",
    status: "shipped",
    lang: "Python",
    summary: "video and audio from over 1000 sites",
    repo: "https://github.com/Pratham71/YtDownloader",
    stack: ["Python", "uv", "yt-dlp", "FFmpeg"],
    images: [],
    // README, "Install"
    install: {
      tabs: [
        { label: "windows", lines: ['powershell -ExecutionPolicy ByPass -c "irm https://raw.githubusercontent.com/Pratham71/YtDownloader/main/scripts/install.ps1 | iex"'] },
        { label: "macos, linux", lines: ["curl -LsSf https://raw.githubusercontent.com/Pratham71/YtDownloader/main/scripts/install.sh | sh"] },
        { label: "uv", lines: ["uv tool install git+https://github.com/Pratham71/YtDownloader.git"] },
        { label: "pipx", lines: ["pipx install git+https://github.com/Pratham71/YtDownloader.git"] },
        { label: "pip", lines: ["pip install git+https://github.com/Pratham71/YtDownloader.git"] },
      ],
      note: "needs FFmpeg and either Node.js 22+ or Deno 2.3+ on your `PATH`. open a new terminal, then run `ytdl doctor`.",
    },
    // README: rows of "All commands" (not counting `ytdl --version`); `-j` takes 1 to 8; browsers listed
    // under "Sites that need a login"
    facts: [
      { label: "commands", value: 16 },
      { label: "parallel jobs", value: 8, note: "at most" },
      { label: "login browsers", value: 9 },
    ],
    links: [{ label: "changelog(7)", href: gh("YtDownloader", "blob/main/CHANGELOG.md") }],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
