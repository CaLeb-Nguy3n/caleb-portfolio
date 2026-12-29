# DESIGN.md — CaLeb Nguy3N (Editorial Art-Magazine Edition)

## 1. Discovery Context
- **Artifact type:** Personal Developer Portfolio / Editorial Identity Site (`Portfolio / brand site`)
- **Subject:** CaLeb Nguy3N — Student & Fullstack Developer based in Vietnam (`UTC+7`). Outgoing, enthusiastic, loves helping people solve technical problems. Active open-source **contributor** to **`neyuki-lang/neyuki`** (`https://github.com/neyuki-lang/neyuki`), a Luau-inspired programming language written in Rust.
- **Verified identities & links:**
  - Email: `calebnguyen_contact@exeguard.click`
  - GitHub profile: `https://github.com/CaLeb-Nguy3n`
  - Contributed repo: `https://github.com/neyuki-lang/neyuki` (`https://neyuki.cc/`)
- **Real data boundary:** Strictly verified user inputs and live GitHub REST API responses — CaLeb Nguy3N is explicitly represented as a **Contributor** (never creator/author) of Neyuki.
- **Brand adjectives:** Expressive, Glacial, Approachable, Editorial, Kinetic.
- **3-word aesthetic essence:** Glacial Magazine Craft.

## 2. Aesthetic Commitment & Signature Move
- **Direction:** Art-Magazine Editorial (`Editorial / magazine` + live open-source telemetry). Twelve-column asymmetric spreads: monumental cover masthead, oversized framed glacial spider-lily artwork plate with crop marks, drop-cap editorial story spread, live GitHub-connected **Neyuki** contribution spread (14-day interactive commit activity bar + latest commits + latest Pull Requests), and bespoke custom-icon Stack & Workflow grid.
- **Signature move:** **The Glacial Art-Plate & Live GitHub Pulse** — bro’s spider-lily emblem (`assets/avatar.jpg`) as the centerpiece gallery plate with registration crop marks and gentle 3D tilt, paired with a live GitHub-driven activity bar, filterable commits, and real-time Pull Request tracker for `neyuki-lang/neyuki`.

## 3. Typography & Color System
- **Display:** `Fraunces` (optical-size `9..144`, `SOFT 50`)
- **Body:** `IBM Plex Sans`
- **Metadata / SHAs / Clock:** `IBM Plex Mono` (`font-variant-numeric: tabular-nums`)
- **Palette (OKLCH with hex fallbacks):**
  - Dark mode (default): Deep Glacial Obsidian `--bg: oklch(0.13 0.014 234)` (`#0a0e13`), `--surface: oklch(0.175 0.018 234)` (`#111720`), `--accent: oklch(0.77 0.088 228)` (`#86bce0`), semantic PR states (`--pr-open` green, `--pr-merged` glacial-lavender-free crisp blue-cyan or semantic merged tone? Wait: use crisp teal/ice-cyan `--pr-merged` outside indigo/violet or keep semantic GitHub clarity with icon + text label!).
  - Light mode: Snow-Paper `--bg: oklch(0.98 0.006 230)` (`#f6f9fc`), `--accent: oklch(0.45 0.108 232)` (`#26618c`).
- **PR State Semantics (never color alone — icon + label + contrast):**
  - `Open`: open-PR SVG + `--pr-open` (`#65c48c` dark / `#1a7445` light)
  - `Merged`: merge-PR SVG + `--pr-merged` (`#86bce0` dark / `#26618c` light — keeps glacial harmony and avoids purple slop!)
  - `Closed`: closed-PR SVG + `--pr-closed` (`#e57c73` dark / `#b83b32` light)

## 4. Live GitHub Integration Architecture
- Endpoints (public unauthenticated GitHub REST API, `Accept: application/vnd.github+json`):
  - `GET /repos/neyuki-lang/neyuki`
  - `GET /repos/neyuki-lang/neyuki/commits?per_page=60`
  - `GET /repos/neyuki-lang/neyuki/pulls?state=all&sort=updated&direction=desc&per_page=8`
- Client-side `sessionStorage` cache (3-minute TTL) + manual Refresh button to protect rate limits.
- Real 14-day Activity Bar built from the fetched commit timestamps (total daily commits vs `CaLeb-Nguy3n` commits, interactive hover/focus readout).
- Filter switch (`All activity` vs `CaLeb-Nguy3n`) for both commits and pull requests.
- Accessible loading, empty, and offline/rate-limit error states with retry action.

## 5. Self-Audit Log
- **Audit date:** 2026-12-30 (v2.1 — Corrected contributor attribution + Live GitHub API integration for `neyuki-lang/neyuki`).
- **Result:** Pass — accurate contributor framing, live commits/activity bar/PRs, WCAG AA contrast across Dark/Light + PR badges, zero `transition: all`, full reduced-motion support.
