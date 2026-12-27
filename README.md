# KunciKarya

**A client portal and payment-lock frontend prototype for independent creatives in Indonesia.**

KunciKarya explores a simpler file-handoff workflow for designers, photographers, and small creative studios. A freelancer creates a project, shares a watermarked preview, and lets a client review the work and explore the payment-to-delivery journey from a single link.

**[Hosted prototype ↗](https://kunci-karya.vercel.app/)** · **[Client portal demo ↗](https://kunci-karya.vercel.app/p/koleksi-raya)** · [Design case study ↗](https://portofolio.satriolehandika.workers.dev/#case-study/kunci-karya)

> **Prototype, not a production payment service.** Payments, invoices, and file unlocking in this frontend are simulated using mock data and browser storage. Do not transfer real money or upload confidential files while exploring the demo. A backend integration and deployment are separate future work; see [the project plan](docs/PLAN.md).

## Interface preview

| Freelancer dashboard | Client portal |
| :---: | :---: |
| ![KunciKarya dashboard showing project statuses](https://raw.githubusercontent.com/satheoooo/portfolio/main/public/projects/kk-dashboard.png) | ![KunciKarya client portal with locked preview](https://raw.githubusercontent.com/satheoooo/portfolio/main/public/projects/kk-portal.png) |

Screens from the project case study. The experience uses two distinct layouts for the freelancer and client.

## What the prototype demonstrates

- **Project management:** dashboard, status-aware actions, project creation/editing/deletion, shareable portal links, invoices and income overview.
- **File preview:** browser-side image preview generation, optional watermark, and a locked-preview state.
- **Client journey:** direct portal access without a demo account, revision-note UI, simulated QRIS/virtual-account checkout, and a post-payment file-release/invoice screen.
- **Connected demo states:** mock project data and preview thumbnails persist in localStorage; marking a demo payment as complete updates the displayed status.
- **Reusable UI:** typed components for buttons, fields, badges, cards, preview images and route layouts.

## Stack

React 19 · TypeScript · React Router 7 · Tailwind CSS v4 · Vite · Oxlint

The interface follows the [design system](docs/DESIGN.md) with central tokens in `src/index.css`, including the lime accent (`#C8F135`), Inter typography, and shared radii and status colors.

## Run locally

```bash
git clone https://github.com/satheoooo/kunci-karya.git
cd kunci-karya
npm install
npm run dev
```

Vite normally serves the demo at `http://localhost:5173`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite development server with HMR |
| `npm run build` | TypeScript check and production build |
| `npm run preview` | Preview the production bundle |
| `npm run lint` | Oxlint checks |

## Explore the routes

The freelancer and client areas intentionally have separate route layouts. Open client routes directly using the sample slug `koleksi-raya`.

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

## Project structure

```text
src/
  components/   Reusable interface primitives and layouts
  pages/        Route-level screens
  lib/          Mock data, local preview logic, account and formatting
  types.ts      Domain types
  index.css     Design tokens
docs/           Product, roadmap, design and handoff documentation
specs/          Feature specifications
```

## Documentation

- [Product requirements](docs/PRD.md)
- [Plan and implementation status](docs/PLAN.md) (source of truth for development status)
- [Design system](docs/DESIGN.md)
- [Handoff notes](docs/HANDOFF.md)
- [Feature specifications](specs/)
