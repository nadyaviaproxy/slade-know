# slade:know Project Plan

## Working Vision

slade:know is an interactive knowledge base for an art-school community. People can browse, search, save, and post knowledge around disciplines, media, processes, references, archives, locations, and peer work. The experience should feel more like a living studio archive than a static wiki.

The first wireframes define two core screens:

- Home/feed: top search bar, left navigation, discipline filters, and a grid of post cards.
- Post detail: a large right-side overlay/panel that opens from a feed card while the feed remains visible behind it.

## Product Goals

- Make it easy to discover practical knowledge by discipline, tag, author, date, and location.
- Let users create posts with text, images/media, tags, discipline, and location.
- Support saving/bookmarking useful posts.
- Keep browsing fast and visual, with enough metadata on cards to scan quickly.
- Grow toward a shared archive that can include SISO and other institutional or student resources.

## Initial Audience

- Slade/UCL students looking for references, technical notes, workshop knowledge, and peer examples.
- Staff or technicians who may contribute resources, guides, or announcements.
- Future maintainers who need a manageable CMS/admin workflow.

## Core Objects

### User

- Name
- Email or institutional login
- Role: student, staff, admin
- Profile image, optional
- Saved posts

### Post

- Title
- Author
- Date published
- Discipline: painting, sculpture, print, media, or future categories
- Tags
- Location: main, woburn, east, etc.
- Summary or excerpt
- Body content
- Media attachments: images, video/audio links, PDFs, embeds
- Visibility status: draft, published, archived

### Taxonomy

- Disciplines
- Tags
- Locations
- Post type, optional: guide, reference, question, event, project, archive item

## First Features

### Feed

- Responsive grid of post cards.
- Cards show title, author, date, discipline, tags, location, and image or excerpt preview.
- Clicking a card opens the post detail panel.
- The page should retain scroll position when closing a post.

### Search And Filtering

- Search by title, tag, author, body text, and location.
- Filter by discipline from the left navigation.
- Explore view for broad discovery.
- Saved view for bookmarked posts.

### Post Detail Panel

- Opens as a right-side overlay on desktop.
- Shows title, author, date, discipline, tags, text, and media.
- Has a clear close button.
- Should support long scrollable content.
- On mobile, the panel can become a full-screen sheet.

### Create Post

- Authenticated users can create a post.
- Fields: title, discipline, tags, location, body, media upload/link.
- Draft and publish states.
- Basic validation for required fields.

### Accounts

- Start with simple email/password or magic-link auth.
- Later option: UCL single sign-on if the project needs institutional access.

## Suggested Tech Stack Options

### Option A: Next.js + Supabase

Best fit for a fast, modern interactive site with authentication, database, file uploads, and a path to production.

- Frontend: Next.js, React, TypeScript
- Styling: Tailwind CSS or CSS Modules
- Database/Auth/Storage: Supabase
- Search: Supabase full-text search first; Meilisearch/Typesense later if needed
- Hosting: Vercel for app, Supabase for backend

Why this is strong: quick to prototype, good auth and media support, easy deployment, flexible enough for a real community platform.

### Option B: Astro/React + Headless CMS

Best if the site becomes more editorial and heavily curated.

- Frontend: Astro with React islands
- CMS: Sanity, Directus, or Payload
- Auth/user saves may require more custom work

Why this is strong: excellent for content publishing, but less direct for community posting.

### Option C: Django

Best if the project wants a traditional, admin-heavy app with server-rendered pages.

- Backend/frontend: Django
- Database: PostgreSQL
- Media: S3-compatible storage
- Search: PostgreSQL full-text search

Why this is strong: durable, mature admin interface, but slower for highly interactive UI unless paired with extra frontend tooling.

## Recommended Starting Stack

Start with Next.js + TypeScript + Supabase.

This gives us a good balance between the wireframed interactive experience and the practical needs of a knowledge base: accounts, posts, search, saved posts, and media. It also lets us build a polished first prototype before committing too deeply to infrastructure.

## Design Direction

- Preserve the strong black-line wireframe language as the first visual identity.
- Use a clean, editorial grid with sharp typography and restrained UI.
- Avoid making the site feel like a generic social feed.
- Cards should be scannable and content-led.
- Detail panels should feel like opening an archive drawer: focused, readable, and still connected to the feed.

## Information Architecture

- Home: main feed
- Explore: broader filters, tags, locations, popular/recent content
- Saved: user bookmarks
- Disciplines: filtered collections
- Archive: institutional or historical resources
- Profile/Me: user posts, saved items, account settings
- Create Post: form or modal/sheet

## Milestones

### Milestone 1: Planning And Prototype Foundation

- Confirm tech stack.
- Create app scaffold.
- Build static home/feed based on wireframe.
- Build static post detail panel interaction.
- Use local mock data.

### Milestone 2: Content Model And Real Data

- Define database schema.
- Connect posts to backend.
- Add read-only feed from database.
- Add post detail routing or panel state.

### Milestone 3: Accounts And Posting

- Add authentication.
- Add create/edit post form.
- Add media upload.
- Add draft/publish status.

### Milestone 4: Discovery

- Add search.
- Add discipline, tag, and location filters.
- Add saved posts.
- Add explore page.

### Milestone 5: Polish And Launch Prep

- Responsive mobile version.
- Accessibility pass.
- Moderation/admin workflow.
- Seed content.
- Deployment.

## Open Questions

- Should anyone be able to read posts, or should the whole site require login?
- Should posting be limited to UCL/Slade accounts?
- Are posts more like wiki entries, social posts, tutorials, project documentation, or all of these?
- Should comments or questions exist in the first version?
- What media types are essential at launch: images, video, audio, PDFs, embeds?
- Does the site need moderation before posts go live?
- Should SISO and Archive link out to existing systems or become content areas inside slade:know?

## Immediate Next Steps

1. Choose the first implementation stack.
2. Create a small design system from the wireframes: layout, type scale, card styles, panel behavior.
3. Scaffold the app.
4. Build the home/feed and post panel using mock data.
5. Review the prototype visually against the wireframes.
