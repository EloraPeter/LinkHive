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

**A lightweight V1** — Short-link creation can be used without an account. An account is required to create and manage an owned bio page; edits and deletes are restricted to its owner. This keeps the share pages public while protecting the controls that change them.

## Impact

The repository includes registration and password login, server-side short links, owned bio pages, click records, owner-only link analytics, and downloadable QR codes. Runtime availability depends on the deployment's PostgreSQL and environment configuration. The application code identifies PostgreSQL through `DATABASE_URL`; it does not pin or document the production database provider. Treat the Vercel URL below as the hosted demo and verify current availability before relying on it for business use.

---

**Stack:** Next.js 14 (App Router) · TypeScript · PostgreSQL · Prisma · Tailwind CSS
**Status:** Hosted prototype · PostgreSQL provider is deployment-configured
