# matheass

A small iPad web app that helps a child remember addition and subtraction up to 10. Every three numbers that belong together, such as 2-7-9, have a creature that hatches when their facts are known and grows when they are still known days later.

The app is in German, works offline, needs no account, and keeps all progress on the device.

## Install on the iPad

1. Open <https://tambourbear.github.io/matheass/> in Safari while online.
2. Tap the share button, then **Add to Home Screen** (**Zum Home-Bildschirm**).
3. Always start the app from its icon, including the very first session. Safari and the Home Screen app keep separate progress.

Deleting the app from the Home Screen can also delete the progress.

## Development

Needs Node.js 22 or newer.

```bash
npm install                    # install the tools
npx playwright install webkit  # install the test browser, once
npm run dev                    # start the app for development
npm test                       # test the learning rules
npm run test:e2e               # build the app and test it in a browser
npm run build                  # build into dist/
npm run preview                # serve the built app
```

Values such as session length and the limit for quick recall are in `src/config.ts`. The creatures are in `src/creatures.ts`, and `node scripts/icons.ts` redraws the app icons.

Every push is tested by GitHub Actions. Pushes to `main` are also published.

Planned and built with [OpenSpec](https://github.com/Fission-AI/OpenSpec) and Claude Code. Specs live in `openspec/`.
