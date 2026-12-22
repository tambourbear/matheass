# Design

## Context

The repository contains no application code yet. The app runs on one iPad, is maintained by one person, and is hosted on GitHub Pages, which serves static files only. See proposal.md for the motivation.

## Goals / Non-Goals

**Goals:**

- Keep the learning rules separate from the screen, so they can be tested without a browser and tuned easily.
- Need no server and little maintenance.
- Allow a later "world" with numbers up to 20 without rewriting the rules.

**Non-Goals:**

- A general learning platform or a scientifically calibrated repetition algorithm.
- Support for old browsers. The target is current Safari on iPad.

## Decisions

### Web app instead of a native app
A Home Screen web app installs from a link and updates by publishing. A native app would need Xcode and either a paid developer account or reinstalling every 7 days. The cost is weaker control over storage.

### TypeScript and Vite, without a UI framework
The app has four screens (start, question, closing, collection), which plain TypeScript and CSS can handle. React or Svelte would add concepts and updates for little benefit. Vitest covers the rules, and Playwright with WebKit covers the main flows.

### Rules as pure functions
```
 screens  -->  session  -->  rules (facts, selection, stages)
    |             |
    |             +------>  storage (load, save)
    +--> styles
```
The rules receive the current time and a random source as inputs, so tests can fix both. Constants such as session length (3 min), quick-recall limit (3 s), trios in learning (4) and days until grown (3) live in one file.

### Order of trios
Trios containing 1 come first, then doubles, then the rest by increasing sum. Trios with 1 are the easiest to derive, and doubles are usually remembered early.

### Choosing the next question
In order: a missed fact that is due again, the opening easy facts, the first addition of a newly introduced trio, then a weighted random choice. Weights are highest for facts last answered wrongly, then slow or unseen facts, then known facts. Hatched trios that can grow today get extra weight. A full spaced-repetition algorithm such as SM-2 was rejected because it is built for large sets of cards and self-rated answers.

### Stored data
One versioned JSON record in `localStorage` holds, per fact, the last result and quick-recall dates and, per trio, its stage and hatch date. It is a few kilobytes, and saving is immediate. IndexedDB would add complexity without a need. The app also requests persistent storage. Unreadable data is moved to a backup key before starting fresh.

### Creatures as emoji
Each trio gets a different animal emoji, with CSS for the egg, cracking, hatched and grown looks. This needs no artwork or licences. Creatures are defined in one list so another theme can replace them.

### Offline use and updates
`vite-plugin-pwa` generates the manifest and the service worker that stores all files. A waiting update is activated only from the start screen, never during a session.

### Publishing
A GitHub Actions workflow runs the tests on every push and publishes `main` to `https://tambourbear.github.io/matheass/` when they pass. The build uses `/matheass/` as its base path.

## Risks / Trade-offs

- [Progress is lost if the Home Screen app or its website data is deleted] → Accept for the first version; consider a backup in a later change.
- [Safari and the Home Screen app keep separate progress] → Explain in the README that the app must be added to the Home Screen before the first session.
- [3 seconds is too strict or too generous for this child] → Keep the limit in one constant and adjust it after watching a few sessions.
- [Hatching feels too slow] → Cracking gives an early sign of progress, and the closing screen always shows a creature.
- [Rewards become more interesting than the maths] → Only remembered facts change creatures; there are no points, streaks or shop.
- [The repository and app are public] → Never put names or other personal details in code, specs or commits.

## Migration Plan

Nothing exists to migrate. Pushing the workflow file needs the `workflow` permission, which the current GitHub sign-in lacks; `gh auth refresh -s workflow` adds it. To roll back a bad release, revert the commit and let the workflow publish again.

## Open Questions

- Which creatures would the child like to collect? Animals are the placeholder, and only the list of creatures changes.
