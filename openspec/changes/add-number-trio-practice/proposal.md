# Proposal

## Why

A second grader who works out basics such as 9 - 2 step by step has little attention left for sums up to 100, and practice becomes something to avoid, subtraction most of all. A few pleasant minutes at a time should turn the basics up to 10 into facts recalled from memory, with progress the child can see.

## What Changes

- Add an iPad-friendly web app for practising addition and subtraction facts up to 10.
- Teach the facts as 25 number trios (such as 2-7-9), so subtraction is learned together with the addition it belongs to.
- Offer sessions of about 3 minutes with a clear end.
- Repeat facts that are missed or slow more often than facts already known.
- Respond to mistakes with a picture of the trio and a later retry, never with a penalty.
- Measure answer speed to tell recall from counting, without showing the child a clock.
- Give every trio a creature that hatches when its facts are known and grows when they are still known days later.
- Make the app installable on the Home Screen, usable offline, and free of accounts and tracking.
- Publish the app from this repository with GitHub Pages.

Not included: numbers above 10, facts with zero, a progress page for parents, sounds, several children, and syncing between devices.

## Capabilities

### New Capabilities

- `fact-practice`: which facts are practised, how a session runs, how questions are chosen, and how answers are handled
- `creature-collection`: how remembered facts become visible progress through creatures
- `ipad-app`: use on an iPad, including installation, offline use, saved progress, language, and privacy

### Modified Capabilities

None.

## Impact

- **Code**: first application code in this repository, plus automated tests.
- **Dependencies**: Node.js build and test tools for development; no server.
- **Systems**: GitHub Actions and GitHub Pages. The repository and the app's address are public.
