# CharFinder

CharFinder is a web app for looking up characters from manhwa and manhua series. Forgot who someone is, or want a quick refresher before the next chapter? Search by name or alias and see their role, relationships and a short summary.

![CharFinder home page](Frontend/docs/screenshot.jpg)

## Goal

To make CharFinder a catalogue that readers build together. Signed-in users will add series and characters, and each submission will be reviewed before it appears publicly.

When adding a series, a user will type its title and pick the right match, with its cover, from a third-party API. The title and any available alternative titles will be filled in automatically, so contributors can focus on character images and details.

## Features

- Search series and characters, including alternative titles and aliases
- Browse all series or all characters, page by page
- Open a series and search within its characters
- View a character's role, race, organisation, relationships, first appearance and summary
- Follow relationships from one character to another

## Roadmap

- [x] Backend API with a PostgreSQL database
- [x] Connect the React frontend to the API
- [ ] User accounts
- [ ] User submissions for series and characters
- [ ] Review and approval of submissions
- [ ] Series lookup through a third-party API
- [ ] Image uploads with Cloudflare R2

## Tech stack

- **Frontend:** React, TypeScript, Vite, React Router, Tailwind CSS, daisyUI
- **Backend:** Node.js, Express, TypeScript, Drizzle ORM, PostgreSQL

## Getting started

You need [Node.js](https://nodejs.org) (the version in `Backend/.nvmrc`), npm and a running PostgreSQL server.

### 1. Clone

```bash
git clone -b with_backend https://github.com/ProgrammerVenerable/CharFinder.git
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

List routes accept `?page=` and `?search=` (up to 100 characters) and return 20 results per page as `{ items, page, pageSize, total }`.

## Disclaimer

CharFinder is a fan-made project and is not affiliated with the creators or publishers of the series it lists. Series titles, characters and artwork belong to their respective owners.