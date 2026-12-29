# Owlareyou.github.io

Jing's project hub: small side projects, most of them runnable in the browser. Live at https://owlareyou.github.io/

## How it's built

- `index.html`: the page. It reads `projects.json` and draws the index, the receipt and one card per project. You don't need to touch it to add a project.
- `projects.json`: the ordered list of projects, plus the "Earlier data work" list.
- Folders like `timeline/` and `chord-map/`: copies of demos whose own repos are private.

Plain static HTML, no build step. GitHub Pages serves whatever is on `main`.

## Add a project

Add one entry to the `projects` list in `projects.json`:

```json
{"order": 150, "id": "my-project", "title": "My project", "status": "live", "art": "log", "receipt": "v1", "tags": ["HTML"], "what": "What it is and what you do in it.", "why": "Why I built it.", "demo": "https://owlareyou.github.io/my-project/", "code": "https://github.com/Owlareyou/my-project", "note": ""}
```

- `order`: where it shows. Lower numbers come first.
- `id`: short name with no spaces. It becomes the card's link, like `owlareyou.github.io/#my-project`.
- `status`: `"live"` or `"in progress"`. In-progress cards are faded and say so.
- `art`: the small drawing on the card. One of `timeline`, `pads`, `map`, `keys`, `widget`, `auction`, `log`, `pot`, `gather`, `promise`, `meme`, `outfit`, `tokens`, `video`. Unknown names fall back to `log`.
- `receipt`: a few words for the receipt at the top, like `30 pieces`.
- `demo`, `code`: links. Leave them `""` if there's none. Only link public pages and public repos.
- `note`: optional grey text, like `iPhone widget, no web demo yet`.

Commit and push. The site updates within a minute or two.

## Reorder projects

Change the `order` numbers in `projects.json`. The page sorts by them, so the position in the file doesn't matter. They go up in steps of 10, so you can slot a new one between two others (for example 25 between 20 and 30) without renumbering the rest.

## Earlier data work

Add `{"name": "repo-name", "what": "One line about it."}` to the `earlier` list. The name must be a public repo under Owlareyou.
