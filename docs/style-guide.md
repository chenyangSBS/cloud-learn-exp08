# Front-End Style Guide & Coding Standards

This document defines the architectural patterns, coding standards, and UI/UX styling constraints for this Next.js project. **All generated code must strictly adhere to these rules.**

---

## 1. Tech Stack & Environment
- **Framework:** Next.js (App Router, Version 14+)
- **Language:** TypeScript (Strict Mode enabled)
- **Styling:** Tailwind CSS (Utility-first)
- **Components:** Shadcn UI (Radix Primitives)
- **Icons:** Lucide React
- **State/Data Fetching:** TanStack Query (React Query) v5 & Axios/Fetch

---

## 2. Architecture & Directory Structure
Follow the standard Next.js App Router structure under `src/`:

```text
src/
├── app/                  # App Router Pages & Layouts (Server Components by default)
│   ├── (auth)/           # Route groups for authentication
│   ├── api/              # Route Handlers (if any)
│   └── layout.tsx        # Root layout
├── components/           # Shared Global UI Components
│   ├── ui/               # Raw/Low-level primitives (Shadcn UI components)
│   └── shared/           # Composition components (Navbar, Sidebar, etc.)
├── features/             # Domain-driven feature modules (Highly Recommended)
│   └── user-management/
│       ├── components/   # Feature-specific components
│       ├── hooks/        # Feature-specific hooks
│       └── services/     # Feature-specific API calls
├── hooks/                # Global reusable React hooks
├── lib/                  # Third-party configurations (utils, axios clients)
├── types/                # Global TypeScript declarations (including generated API types)
└── utils/                # Pure helper functions