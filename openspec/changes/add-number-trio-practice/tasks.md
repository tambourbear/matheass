# Tasks

## 1. Project setup

- [x] 1.1 Create the Vite and TypeScript project with Vitest and Playwright (WebKit), and verify that the build and one sample test of each kind pass
- [x] 1.2 Add the development commands to README.md and verify that each one runs as written

## 2. Learning rules

- [x] 2.1 Generate the trios and their facts, and verify with tests that there are 25 trios and 90 facts, including doubles
- [x] 2.2 Define the trio order and the tunable constants, and verify the order with tests
- [x] 2.3 Implement answer evaluation and quick recall, and verify correct, slow, wrong and correct-after-help cases with tests
- [x] 2.4 Implement creature stages, and verify with tests that they crack, hatch, grow only after 3 calendar days, and never go backwards
- [x] 2.5 Implement question selection, and verify with tests the easy start, the limit of 4 trios, addition before subtraction, retry after 2 to 4 questions, weighting, and no immediate repeats
- [x] 2.6 Implement the session flow with active time only, and verify with tests the final question, the background pause and the early exit

## 3. Saved progress

- [x] 3.1 Implement versioned saving and loading, and verify with tests that progress survives a reload
- [x] 3.2 Handle blocked storage and damaged data, and verify with tests that practice still works and damaged data is kept

## 4. Screens

- [x] 4.1 Build the start screen with one large start button and the storage notice, and verify both with a browser test
- [x] 4.2 Build the question screen with buttons 0 to 10, and verify button size and visibility in portrait and landscape with browser tests
- [x] 4.3 Build the trio view with dots for introductions and mistakes, and verify both flows with browser tests
- [x] 4.4 Build the 25 creatures and the collection screen, and verify stages and the hatched count with a browser test
- [x] 4.5 Build the closing screen, and verify the cases with and without a stage change with browser tests
- [x] 4.6 Review all screens in screenshots, and verify that text is German and that no timer, speed message or failure signal appears

## 5. iPad app and publishing

- [x] 5.1 Add the manifest, icons and offline support, and verify with a browser test that a full session works offline
- [x] 5.2 Activate updates only from the start screen, and verify with a test that a session is not interrupted
- [x] 5.3 Verify with a browser test that a session sends no requests to other addresses
- [ ] 5.4 Add the GitHub Actions workflow and enable GitHub Pages, and verify that tests run and the public address loads the app
- [ ] 5.5 Document installation on the iPad in README.md, including adding it to the Home Screen before the first session, and verify the steps on the iPad

## 6. Integration check

- [ ] 6.1 Play one full session on the iPad, online and offline, and verify full screen, rotation, touch and saved progress

## Workflow follow-up

- Watch a few real sessions and adjust the quick-recall limit if needed.
- Archive the change once it has been reviewed and works on the iPad.
