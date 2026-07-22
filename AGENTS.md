# AGENTS.md

## Project Snapshot

This is a Vue 3 + Vite front end for BusTicketSimulation.WebUI. The app uses Pinia for state, Vue Router for navigation, and Bootstrap + Bootstrap Icons for styling.

Key entry points:
- [README.md](README.md)
- [src/main.js](src/main.js)
- [src/App.vue](src/App.vue)
- [src/router/index.js](src/router/index.js)
- [src/stores/counter.js](src/stores/counter.js)

## Working Rules

- Prefer Composition API and Pinia store patterns already used in [src/stores/counter.js](src/stores/counter.js).
- Keep shared app setup in [src/main.js](src/main.js); Bootstrap styles and scripts are imported there.
- Use the `@` alias for imports from `src/`.
- Keep UI text and labels consistent with the existing Turkish wording unless the task explicitly changes localization.
- Update router definitions in [src/router/index.js](src/router/index.js) when adding navigable views.

## Commands

- Install dependencies: `npm install`
- Start dev server: `npm run dev`
- Build for production: `npm run build`
- Format source: `npm run format`

## Notes For Agents

- The current app is still a starter shell, so avoid inventing backend integration details that are not present in the repo.
- Check the README first for baseline setup, then inspect the source files above for the current implementation shape.