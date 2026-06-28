# LinkHive
**A production-grade short-link and bio-page platform — built to outperform link-in-bio tools that weren't designed for low-bandwidth, high-density markets.**

🔗 Live: https://linkhive-psi.vercel.app

---

## Context & Scale

Most "link-in-bio" tools (Linktree, Bio.fm, and clones) are built assuming fast, stable connections and Western hosting latency. They're heavy, slow on 3G/4G, and rarely optimized for users in bandwidth-constrained regions — which is most of Africa's mobile-first internet population.

LinkHive solves this directly: a short-link and bio-page system engineered from the ground up for **speed and low data cost**, without sacrificing the analytics and customization features users expect from premium tools.

This isn't a clone with a different color scheme. It's a deliberate architecture exercise: how much can you strip out of a link-in-bio platform while keeping it production-grade?

## Engineering Decisions

**Next.js App Router over a typical SPA** — Bio pages and redirects are server-rendered, not client-hydrated. That means a user's bio page loads and renders before any JavaScript has to run — critical on slow connections where every extra round-trip costs seconds, not milliseconds.

**PostgreSQL + Prisma over a NoSQL store** — Click analytics, link mappings, and bio-page structures are relational by nature (a bio page *has many* links, a link *has many* click events). Prisma gives type-safe queries and migration discipline, so the schema doesn't silently drift as features are added — a deliberate choice over a faster-to-prototype-but-harder-to-maintain document store.

**Server-side redirects, not client-side routing** — The `/l/[slug]` redirect path resolves on the server before any page paint. This keeps redirect latency minimal and avoids the flash-of-blank-page problem common in client-routed shorteners.

**Stripped-down V1 by design, not by limitation** — No mandatory auth, no bloated theme engine in Phase 1. The architecture deliberately separates *what ships now* from *what's planned* (analytics depth, custom themes, social icons), so the core redirect/bio-page path stays fast and the feature surface grows without touching that core.

## Impact

LinkHive is live in production on Vercel, with a working short-link engine, bio-page builder, click analytics, and QR code generation already shipped — not mocked, not in a design file. The schema and API layer are built to take on additional clients' link infrastructure without a rewrite, which is the actual point: this isn't a portfolio toy, it's infrastructure that's ready to be white-labeled or extended for a paying client tomorrow.

---

**Stack:** Next.js 14 (App Router) · TypeScript · PostgreSQL · Prisma · Tailwind CSS
**Status:** Live · Actively maintained · Production deployment on Vercel
