# TabWarp

Switch between your most recently used tabs, or search across all open tabs,
with a keyboard-first switcher for Chrome.

Press `Alt+Q` and TabWarp shows your recent tabs with the previous one already
highlighted, so `Alt+Q` then `Enter` jumps straight back. Start typing to search
every open tab by title or URL.

## Features

- **Most-recently-used order**: tabs are listed in the order you last visited
  them, across all windows.
- **Search everything**: with an empty search box you see the 8 most recent
  tabs; typing searches all open tabs by title and URL. Every word must match,
  in any order (`repo pulls` finds `github.com/acme/repo/pulls`).
- **Full URL under each title**: tabs on the same site are easy to tell apart
  by their paths.
- **Works on browser pages too**: on pages where extensions can't draw
  (`chrome://` pages, the Chrome Web Store), TabWarp opens as a popup instead.
- **Stays out of the way**: while the switcher is open, `Esc`, `Enter`, the
  arrows and `Tab` go to TabWarp, not to the page underneath.

## Keyboard shortcuts

| Key                         | Action                                  |
| --------------------------- | --------------------------------------- |
| `Alt+Q` (`Option+Q` on Mac) | Open the switcher; press again to move down |
| Type                        | Search all open tabs                    |
| `↓` / `Tab`                 | Next tab                                |
| `↑` / `Shift+Tab`           | Previous tab                            |
| `Enter`                     | Switch to the highlighted tab           |
| `Esc`                       | Close                                   |

You can also click a tab to switch to it, or click outside the panel to close.

To change the shortcut, go to `chrome://extensions/shortcuts`. If another
extension already uses `Alt+Q`, Chrome leaves it unassigned and you'll need to
set it there.

## Install

TabWarp isn't on the Chrome Web Store yet, so you build and load it yourself.
You need [Node.js](https://nodejs.org/) 18 or newer and Chrome 127 or newer.

```sh
git clone https://github.com/<your-username>/tabwarp.git
cd tabwarp
npm install
npm run build
```

Then in Chrome:

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the `dist/` folder.

## Permissions

| Permission                  | Why                                                        |
| --------------------------- | ---------------------------------------------------------- |
| `tabs`                      | Read tab titles and URLs, and switch tabs                  |
| `storage`                   | Remember your recent-tab order (session only, cleared when Chrome closes) |
| `scripting`                 | Add the switcher to tabs that were open before installing  |
| `favicon`                   | Show each site's icon                                      |
| `activeTab`                 | Access the current tab when you use the shortcut           |
| Host access to all sites    | Show the switcher on any page you're on                    |

TabWarp doesn't send any data anywhere. Everything stays in your browser.

## Development

```sh
npm install
npm run dev     # build, then rebuild on every save
npm test        # unit tests (Node's built-in test runner)
npm run build   # production build into dist/
```

After a rebuild, click the reload icon on TabWarp's card in `chrome://extensions`.

Plain Vite runs three builds into `dist/`:

```
src/background/   service worker: recent-tab order, shortcut, tab switching
src/content/      in-page switcher, drawn in a shadow DOM (built as one IIFE file)
src/popup/        popup version for pages where the in-page switcher can't run
src/shared/       search, keyboard handling and UI used by both switchers
public/           manifest.json, copied to dist/ as-is
test/             unit tests
```

## Known limitations

- On macOS, release `Option` before typing a search, or you'll type special
  characters like `œ`.
- A few sites listen for keys before anything else on the page; they may still
  react to letters you type in the search box. Navigation keys (`Esc`, `Enter`,
  arrows, `Tab`) always go to TabWarp.

## License

[MIT](LICENSE)
