# CharFinder

CharFinder is a web app for looking up characters from manhwa and manhua series. Forgot who someone is, or want a quick refresher before the next chapter? Search by name or alias and see their role, relationships and a short summary.

For now it covers series from Asura Scans only.


![CharFinder home page](docs/screenshot.jpg)


**Live demo:** _coming soon_

## Features

- **One search box for everything.** Search series and characters from the home page. Alternative titles and a character's other names count as matches too.
- **Browse by series.** Click a series to see only its characters, and search within that series. Each card shows the chapter where the character first appears.
- **Character details.** See a character's role, race, organization or sect, relationships, aliases and a short summary. Only the main details are shown, not everything about a character.
- **Follow the relationships.** Click a related character to jump straight to their page.

## Tech stack

React, TypeScript, Tailwind CSS, daisyUI

## Getting started

You need [Node.js](https://nodejs.org) and npm installed.

```bash
git clone https://github.com/ProgrammerVenerable/CharFinder/
cd charfinder
npm install
npm run dev
```

Then open the address printed in the terminal.

## Data

There is no backend yet. The series and characters are stored in a data file inside the project. Each character has a name, aliases, role, race, organization, relationships, the chapter of their first appearance and a short summary.

## Status and roadmap

CharFinder is an early version.

- [ ] Add series from more sources
- [ ] Move the data into an API with hosted images
- [✅] Improve the styling

## Disclaimer

CharFinder is a fan-made project and is not affiliated with Asura Scans or the creators of the series it lists. Series titles, characters and artwork belong to their respective owners.
