# ADR-0001: Browser-first app with a single serverless AI endpoint

- **Status:** Accepted
- **Date:** 2026-11-07
- **Deciders:** Person A, Person B

## Context
We have two people and four weeks. Judges must be able to open a link and play immediately. A traditional backend (a server, a database, auth) would cost time we need for polish.

## Decision
- Story mode runs entirely in the browser from static files.
- Your Story mode uses one serverless function (`POST /api/generate-scene`), which calls the Claude API. The hosting provider is not decided yet.
- There is no database and no user accounts. Completion flags live in `localStorage`.

## Consequences
- ✅ Near-zero ops. Free hosting. Preview deployments per PR.
- ✅ Story mode still works if the AI service is down.
- ❌ No saved progress across devices (acceptable for the hackathon).
- ❌ The API key must be protected with rate limiting on the function.
