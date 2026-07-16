# slade:know

Planning and development workspace for an interactive knowledge base website where people can browse, search, save, and post community knowledge.

## Current Status

This project is at the planning/prototype stage. The first product direction is based on two wireframes:

- Home/feed with search, navigation, discipline filters, and post cards.
- Post detail overlay/panel that opens from the feed.

## Run Locally

Install the project once:

```bash
npm install
```

Start the local website:

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

## Start Here

- [Project plan](docs/project-plan.md)

## Prototype Notes

The current prototype is a Next.js app with mock post data and local-only routing. It is intentionally configured for easy local design work first.

## Recommended First Build

The current recommendation is to start with:

- Next.js
- React
- TypeScript
- Supabase for database, auth, and media storage

The first prototype should use mock data so the core browsing interaction can be shaped before backend details slow things down.
