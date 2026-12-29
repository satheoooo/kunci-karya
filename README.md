<div align="center">

<img src="public/logo-icon.svg" width="96" height="96" alt="KunciKarya logo">

<h1>KunciKarya</h1>

<p><strong>Preview. Review. Release.</strong></p>

<p>A client portal and payment-lock frontend prototype for independent creatives in Indonesia.<br>Explore the journey from a shared preview to a completed creative handoff.</p>

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 7">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/status-frontend_prototype-C8F135?style=flat-square&labelColor=252525" alt="Frontend prototype">
</p>

<p>
  <a href="https://kunci-karya.vercel.app/">Live prototype</a> ·
  <a href="https://kunci-karya.vercel.app/p/koleksi-raya">Client portal demo</a> ·
  <a href="https://portofolio.satriolehandika.workers.dev/#case-study/kunci-karya">Design case study</a>
</p>

<p>
  <a href="#features">Features</a> ·
  <a href="#gallery">Gallery</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#testing">Testing</a> ·
  <a href="#documentation">Documentation</a>
</p>

<img src="https://raw.githubusercontent.com/satheoooo/portfolio/main/public/projects/kk-dashboard.png" width="920" alt="KunciKarya dashboard showing project statuses">

</div>

## About KunciKarya

KunciKarya explores a simpler commissioned-work handoff for designers, photographers and small creative studios. A freelancer creates a project, shares a watermarked preview, and lets a client review the work and explore the payment-to-delivery journey from one link, instead of scattering previews, revisions and invoices across multiple tools.

> **Prototype, not a production payment service.** All frontend payments, invoices and file unlocking are simulated using mock data and browser storage. Do not scan the demo QR code with a payment app, transfer real money, or upload confidential files. Local preview data is not synchronized across devices or browser profiles. Backend integration is separate from this frontend; the project is not a live payment service.

## Features

| Workflow | Prototype capability |
| --- | --- |
| Freelancer workspace | Dashboard, status-aware actions, create/edit/delete projects, invoice and income overview |
| Project handoff | Generate a shareable portal link with a watermarked preview |
| Client portal | View a locked preview without a demo account and explore revision-note UI |
| Simulated checkout | Choose QRIS or virtual account and mark the demo as paid |
| Delivery | Explore the post-payment file list and invoice; the dashboard reflects the demo payment status |
| Reusable UI | Typed buttons, fields, badges, cards, preview images and route layouts |

The interface follows the [design system](docs/DESIGN.md), with a lime accent (`#C8F135`), Inter typography, shared radii and status colors.

## Gallery

| Freelancer dashboard | Client portal |
| :---: | :---: |
| ![Freelancer dashboard](https://raw.githubusercontent.com/satheoooo/portfolio/main/public/projects/kk-dashboard.png) | ![Client portal with locked preview](https://raw.githubusercontent.com/satheoooo/portfolio/main/public/projects/kk-portal.png) |

Screens from the design case study; the freelancer and client experiences use separate layouts.

## Compatibility

| Component | Requirement |
| --- | --- |
| Operating system | Linux, Windows or macOS with Node.js and a modern browser |
| Node.js | 22.12+ or 24 LTS recommended (Vite also supports 20.19+) |
| Package manager | npm, included with Node.js |
| Browser | Recent Chrome, Edge, Firefox or Safari; browser storage and modern Web APIs enabled |
| Backend credentials | Not required for this frontend mock |

These are development requirements, not a claim that every OS/browser combination has been tested.

## Getting started

Install [Git](https://git-scm.com/downloads) and [Node.js](https://nodejs.org/en/download) for your operating system first. Open a terminal and confirm:

```text
git --version
node --version
npm --version
```

### Linux

Open Terminal after installing the recommended Node.js version and Git.

```bash
git clone https://github.com/satheoooo/kunci-karya.git
cd kunci-karya
npm ci
npm run dev
```

### Windows (PowerShell)

Install Git for Windows and Node.js via their official installers, then open a new PowerShell window.

```powershell
git clone https://github.com/satheoooo/kunci-karya.git
Set-Location kunci-karya
npm.cmd ci
npm.cmd run dev
```

Using `npm.cmd` avoids needing to change PowerShell's script-execution policy.

### macOS

Install Git and Node.js using their official installers (or an existing package manager), then open Terminal.

```bash
git clone https://github.com/satheoooo/kunci-karya.git
cd kunci-karya
npm ci
npm run dev
```

Open the local URL printed by Vite (normally **http://localhost:5173**). Keep the terminal running while you browse; use `Ctrl+C` to stop the server.

## Testing

### 1. Static checks and build

From the repository directory, use Terminal on Linux/macOS:

```bash
npm run lint
npm run build
npm run preview
```

On Windows (PowerShell):

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd run preview
```

Lint runs Oxlint. Build runs TypeScript project checks and Vite's production build. Preview serves the generated bundle (normally **http://localhost:4173**). Stop any running preview with `Ctrl+C`. No automated unit/E2E test script is defined in the current package manifest.

### 2. Manual smoke test

Use only sample data and harmless test images; do not make any real payments. These are expected results to check manually, not certified test outcomes.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Open the local home page | Mock projects and their statuses appear |
| 2 | Create a test project with a non-sensitive sample image, then edit its details | The dashboard and project form reflect the mock changes |
| 3 | Open the shared portal link in another tab of the same browser profile | Newly generated preview and locked state appear |
| 4 | Open `/p/koleksi-raya` in a fresh browser profile | The built-in sample portal appears locked |
| 5 | Explore checkout; choose QRIS or virtual account, then press **Saya Sudah Bayar** | The demo navigates to the success screen without a real transfer |
| 6 | Return to the dashboard and reload | The associated sample project shows the simulated paid state |
| 7 | Try narrow and wide viewport sizes in DevTools | Inspect navigation, image scaling and page layout |
| 8 | Clear only this local site's storage or use a fresh profile | The default mock state returns |

### 3. Troubleshooting

| Issue | What to try |
| --- | --- |
| `node` or `npm` not found | Reopen the terminal after installing Node.js, then check its version |
| Windows blocks npm script execution | Use `npm.cmd` as shown above |
| Port 5173 already occupied | Use the alternative local URL printed by Vite |
| Payment demo already marked paid | Use a fresh browser profile or clear storage for the local origin; this removes local demo projects too |
| Preview does not appear on another device | Expected: previews are browser-local, not synchronized to a shared server |
| Preview of the production build fails | Run `npm run build` successfully before `npm run preview` |

## Explore the routes

The freelancer and client areas intentionally have separate layouts.

| Route | Experience |
| --- | --- |
| `/` | Freelancer dashboard |
| `/proyek/baru` | Create a project |
| `/proyek/:id/bagikan` | Share client portal |
| `/proyek/:id/edit` | Edit project |
| `/proyek/:id/hapus` | Delete project confirmation |
| `/proyek/:id/invoice` | Freelancer invoice |
| `/pendapatan`, `/pengaturan` | Income and settings |
| `/p/koleksi-raya` | Sample client portal |
| `/p/koleksi-raya/bayar` | Simulated checkout |
| `/p/koleksi-raya/sukses` | Mock payment success and delivery |
| `/p/koleksi-raya/revisi` | Revision-note UI |

## Tech stack

React 19 · TypeScript · React Router 7 · Tailwind CSS 4 · Vite · Oxlint.

```text
src/
  components/   Reusable interface primitives and layouts
  pages/        Route-level screens
  lib/          Mock data, local preview logic, account and formatting
  types.ts      Domain types
  index.css     Design tokens
public/         Brand assets
docs/           Product, roadmap, design and handoff documentation
specs/          Feature specifications
```

## Documentation

- [Product requirements](docs/PRD.md)
- [Plan and implementation status](docs/PLAN.md) (source of truth for development status)
- [Design system](docs/DESIGN.md)
- [Handoff notes](docs/HANDOFF.md)
- [Feature specifications](specs/)

<p align="center">Designed and built by <a href="https://github.com/satheoooo">Satrio Lehandika Putra</a> · <a href="https://portofolio.satriolehandika.workers.dev/">Portfolio</a></p>
