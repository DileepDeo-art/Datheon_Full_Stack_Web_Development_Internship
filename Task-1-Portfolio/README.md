# DILEEP.DEO — Futuristic Developer Portfolio

> **ENGINEERING INTELLIGENCE. BUILDING THE UNEXPECTED.**

The personal developer portfolio and interactive digital identity of **Dileep Prasad Deo** — a B.Tech CSE (Artificial Intelligence & Machine Learning) student at SRM Institute of Science and Technology, Delhi NCR.

---

## Features

- **Cinematic AI OS Boot Screen** — Canvas-rendered particle neural lattice, projected 3D wireframe icosahedron core, `DILEEP.DEO` logo assembly, 5-stage system status progression (`INITIALIZING INTERFACE` → `SYSTEM READY`), font/DOM readiness tracking with graceful fallback cap, and an instant **Skip Intro** button.
- **Interactive 3D Hero Universe** — Lazy-loaded React Three Fiber neural field, geodesic core, plasma halo, orbiting data satellites, mouse-reactive camera rig, and WebGL/reduced-motion fallback.
- **Unaltered Real Portrait Frame** — Displays the original `public/images/profile.jpg` cleanly inside an orbital cyan/violet glassmorphism frame with zero facial modification.
- **Dark / Light Mode Toggle** — Full theme system with `localStorage` persistence, OS theme detection on first visit, zero-flash initialization script, and adaptive styling across every section.
- **Project Showcase & Archive** — Featured editorial layouts plus a searchable, filterable archive covering:
  - **OMNILANG AI** — Multilingual AI translation platform ([Live](https://omnilang-ai.vercel.app) · [GitHub](https://github.com/DileepDeo-art/OMNILANG-AI))
  - **FitVision AI** — Exercise recognition & pose analysis platform
  - **AI Virtual Mouse** — Touchless hand-gesture cursor control ([GitHub](https://github.com/DileepDeo-art/AI-Virtual-Mouse))
  - **AirBoard** — Virtual air-writing & drawing canvas ([GitHub](https://github.com/DileepDeo-art/AirBoard))
  - **CyberScan V3** — YuNet/SFace/ONNX face detection & recognition scanner
  - **AI Classroom Attendance System** — Streamlit-based face-assisted attendance app
  - **LifeOS** — Modular personal intelligence & productivity command center
  - **CyberShield** — Archived cybersecurity exploration entry (details pending verification)
- **Project Detail Modal** — Animated case view with Overview, Problem Statement / Objective, Core Features, Technology Stack, Technical Implementation, Challenges, Planned Improvements, gallery switcher, `Escape` closing, and keyboard Prev/Next navigation.
- **Interactive Skills Constellation** — Category-filtered node graph with animated radar sweep and honest descriptive labels (no fabricated percentages).
- **Journey & Education Timeline** — Scroll-scrubbed vertical timeline highlighting B.Tech CSE (AI & ML) at SRM IST Delhi NCR and the Udemy/Pierian Training Python for Data Science & ML certification.
- **Resume System** — Dedicated Resume section and Hero download button auto-wired to `public/Dileep_Prasad_Deo_Resume.pdf`, complete with inline PDF preview and open-in-new-tab controls.
- **Live GitHub Hub** — Pulls live public repository data from the GitHub API with graceful fallback to verified repository shortcuts.
- **Communication Terminal** — Verified email (`dileepdeo2006@gmail.com` with `mailto:` + copy-to-clipboard), LinkedIn, GitHub, and a working direct mail composer (no fake backend submission).
- **Command Palette & Navigation** — Floating glass navbar, animated full-screen mobile hamburger menu (`Escape`-dismissible), scroll progress rail, back-to-top ring, custom desktop cursor, and `Ctrl/Cmd+K` quick navigator.

---

## Tech Stack

- **Core**: React 18, TypeScript, Vite 6
- **Styling**: Tailwind CSS 3, CSS custom properties (dark/light tokens)
- **Motion & Scroll**: Framer Motion, GSAP (`ScrollTrigger`), Lenis
- **3D & Graphics**: Three.js, React Three Fiber, `@react-three/drei`, HTML5 2D Canvas
- **Icons**: Lucide React

---

## Getting Started

### Prerequisites
- Node.js 18+ (tested with Node 26)
- npm 9+

### Installation & Development

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev
```

Open `http://localhost:5173` in your browser.

### Typecheck & Production Build

```bash
# Run TypeScript check
npm run typecheck

# Build optimized production bundle to dist/
npm run build

# Preview production build locally
npm run preview
```

---

## Project Structure

```text
DILEEP-PORTFOLIO/
├── public/
│   ├── Dileep_Prasad_Deo_Resume.pdf   # Active resume PDF
│   ├── favicon.svg                    # Custom animated DILEEP.DEO favicon
│   ├── robots.txt
│   ├── sitemap.xml
│   └── images/
│       ├── profile.jpg                # Original unaltered portrait
│       ├── certificates/              # Optional certificate images
│       └── projects/                  # Optional project screenshots
├── src/
│   ├── components/
│   │   ├── canvas/                    # HeroUniverse (3D) & WebGLFallback
│   │   ├── layout/                    # Navbar & Footer
│   │   ├── preloader/                 # CinematicPreloader
│   │   ├── projects/                  # Featured, Archive, Modal, Artwork, TiltCard
│   │   ├── sections/                  # Hero, About, Arsenal, Journey, GitHub, Resume, Contact, 404
│   │   └── ui/                        # BrandLogo, CreatorPortrait, ThemeToggle, Cursor, etc.
│   ├── data/                          # Centralized editable content files
│   ├── lib/                           # Theme context, hooks, asset checks, GitHub hook
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── tailwind.config.js
└── vite.config.ts
```

---

## Screenshots

Add screenshots of the deployed desktop and mobile views inside `docs/screenshots/` and link them here:

- _Desktop Hero (Dark Mode)_ — _coming soon_
- _Desktop Hero (Light Mode)_ — _coming soon_
- _Projects & Modal View_ — _coming soon_
- _Mobile View_ — _coming soon_

---

## Live Deployment

- **Live URL**: _Deploy URL placeholder (e.g., `https://dileep-deo.vercel.app`)_
- **GitHub**: [github.com/DileepDeo-art](https://github.com/DileepDeo-art)
- **LinkedIn**: [linkedin.com/in/dileep-prasad-deo-3380103a8](https://www.linkedin.com/in/dileep-prasad-deo-3380103a8/)
- **Email**: [dileepdeo2006@gmail.com](mailto:dileepdeo2006@gmail.com)

---

## Customizing Content

All personal information, projects, skills, education milestones, navigation items, and social links live in `src/data/` so updates require zero layout changes. See [public/ASSETS_README.md](public/ASSETS_README.md) for drop-in screenshot and asset paths.
