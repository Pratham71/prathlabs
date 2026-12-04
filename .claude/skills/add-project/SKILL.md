---
name: add-project
description: Add a project to the portfolio (home page row, its /projects/<slug> page, sitemap, llms.txt, structured data). Use when asked to add, feature or showcase a project or repo on this portfolio.
---

# Add a project

Everything derives from `content/projects/index.ts`; the page, sitemap, llms.txt, JSON-LD, OG image
and the prompt's `projects` / `open <name>` commands all pick the new entry up.

1. Read the repo first (`gh api repos/<owner>/<repo>/readme -H "Accept: application/vnd.github.raw"`,
   `gh api repos/<owner>/<repo>/languages`). Only state facts the README or code supports.
2. Add an entry to `projects` in `content/projects/index.ts` (order = home page order):
   - `slug`: lowercase, `[a-z0-9-]`, short (it's shown as `slug(section)`).
   - `section`: 1 for a program/app, 7 for an overview/system (like homelab).
   - `status`: `active` | `building` | `shipped`.
   - `summary`: **40 characters max** (a test enforces it), lowercase, no trailing period.
   - `repo`: `https://github.com/...`. `stack`: the real stack, most important first.
   - `images`: `[]` is fine. With images: put `.webp` files in `public/projects/`, give real
     `width`/`height`, an `alt` describing the screenshot and a short lowercase `caption`.
     Never use screenshots that show personal info.
   - Optional, each one adds a man-page section (leave it out and the section is absent). Copy
     commands and numbers verbatim from the README or count them from the repo, and say where in a
     comment above the field:
     - `install: { tabs: [{ label, lines }], note }`: SYNOPSIS, a copyable snippet with one tab per
       route (`windows`, `linux, macos`, `source`). Omit it when the README has no clean commands.
     - `facts: [{ label, value, note }]`: fixed numbers for VERSIONS (tests, examples, services...).
       The latest release, commit count, last commit and language bar come from GitHub by themselves.
     - `diagrams: [{ text, alt, caption }]`: an ASCII diagram from the README, shown under FIGURES.
     - `links: [{ label, href }]`: SEE ALSO entries beside `source(1)` (releases, docs, changelog).
3. Write `content/projects/<slug>.mdx`: one plain sentence on what it is (and why it exists, if the
   README says), then 2 to 5 bullets on how it's built. Match the tone of `vessel.mdx` /
   `homelab.mdx` (short, concrete, no hype).
   - Optional `content/projects/<slug>.examples.mdx` becomes EXAMPLES. Components it can use:
     `<Terminal cmd="..." exit={0} out={`...`} />` for a command and its real output (give `cmd` and
     `exit` only when the README states them; escape backticks in `out`), `<Snippet tabs={[...]} />`
     or `<Snippet lines={[...]} />` for commands without output, and `<TextFigure text alt caption />`.
     Never invent output.
4. Run the checks from the `ship-change` skill.
