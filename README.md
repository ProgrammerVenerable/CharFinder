# CharFinder

CharFinder is a web app for looking up characters from manhwa and manhua series. Forgot who someone is, or want a quick refresher before the next chapter? Search by name or alias and see their role, relationships and a short summary.

![CharFinder home page](Frontend/docs/screenshot.jpg)

## Goal

To make CharFinder a catalogue that readers build together. Signed-in users will add series and characters, and each submission will be reviewed before it appears publicly.

When adding a series, a user will type its title and pick the right match, with its cover, from a third-party API (currently [MangaDex](https://mangadex.org)). The title and any available alternative titles will be filled in automatically, so contributors can focus on character images and details.

## Features

- Search series and characters, including alternative titles and aliases
- Browse all series or all characters, page by page
- Open a series and search within its characters
- View a character's role, race, organisation, relationships, first appearance and summary
- Follow relationships from one character to another

## Roadmap

- [x] Backend API with a PostgreSQL database
- [x] Connect the React frontend to the API
- [x] User accounts
- [ ] User submissions for series and characters
- [ ] Review and approval of submissions
- [ ] Series lookup through a third-party API (backend search and covers work; the submission page is next)
- [ ] Image uploads with Cloudflare R2

## Tech stack

- **Frontend:** React, TypeScript, Vite, React Router, Tailwind CSS, daisyUI
- **Backend:** Node.js, Express, TypeScript, Drizzle ORM, PostgreSQL

## Getting started

You need [Node.js](https://nodejs.org) (the version in `Backend/.nvmrc`), npm and a running PostgreSQL server.

### 1. Clone

```bash
git clone https://github.com/ProgrammerVenerable/CharFinder.git
cd CharFinder
```

### 2. Create the database

```bash
createdb charfinder
```

### 3. Start the backend

```bash
cd Backend
npm install
cp .env.example .env   # then edit .env
npm run dev
```

Database migrations run automatically when the server starts. `npm run dev` does not watch for changes, so restart it after editing the code.

### 4. Start the frontend

In a second terminal, from the project root:

```bash
cd Frontend
npm install
npm run dev
```

Open the address printed in the terminal. In development, Vite forwards `/api` requests to `http://localhost:3000`.

A new database is empty, so no series or characters appear until you add some.

## API

| Method | Route | Returns |
|---|---|---|
| GET | `/api/series` | A page of series |
| GET | `/api/series/:id` | One series |
| GET | `/api/series/:id/characters` | A page of that series' characters |
| GET | `/api/characters` | A page of characters |
| GET | `/api/characters/:id` | One character with relationships |
| GET | `/api/mangadex/series?search=` | Up to 10 matching series from MangaDex |
| GET | `/api/mangadex/covers/:mangaId/:fileName` | A cover thumbnail from MangaDex |

### Accounts and submissions

| Method | Route | Login | What it does |
|---|---|---|---|
| POST | `/api/auth/signup` | No | Creates an account from `username`, `email` and `password` |
| POST | `/api/auth/login` | No | Logs in with `username` and `password`, and sets a session cookie |
| POST | `/api/auth/logout` | No | Ends the current session, if there is one |
| GET | `/api/auth/me` | Yes | Returns the logged-in user |
| GET | `/api/auth/me/series` | Yes | A page of your submitted series, with their review status |
| GET | `/api/auth/me/characters` | Yes | A page of your submitted characters, with their review status |
| POST | `/api/series` | Yes | Submits a series for review |
| POST | `/api/series/:id/characters` | Yes | Submits a character for review |

### Pagination and search

The series and character list routes, including your own submissions, accept `?page=` and `?search=` (up to 100 characters) and return 20 results per page as `{ items, page, pageSize, total }`.

## Third-party APIs

### MangaDex

Series search results, alternative titles and cover images are provided by [MangaDex](https://mangadex.org) through the [MangaDex API](https://api.mangadex.org/docs/). Thank you to the MangaDex team and community for making this data available.

- **What it is used for:** finding a series by title, with its alternative titles and cover. CharFinder does not host or link to chapters.
- **Setup:** none. These endpoints need no API key.
- **Requests go through the backend:** MangaDex does not allow other websites to call its API from the browser or hotlink its images, so the backend fetches both.
- **Rate limit:** MangaDex allows about 5 requests per second per IP address. When the limit is reached, CharFinder's search route returns a 429.
- **No ads or paid services:** MangaDex does not allow either on projects that use its API. If you run your own copy of CharFinder, its [usage policy](https://api.mangadex.org/docs/) applies to you too.

CharFinder is not affiliated with or endorsed by MangaDex.

## Disclaimer

CharFinder is a fan-made project and is not affiliated with the creators or publishers of the series it lists. Series titles, characters and artwork belong to their respective owners.