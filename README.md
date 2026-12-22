# GATE study tracker

A React dashboard for finding syllabus topics, keeping notes and tracking progress across subjects.

## Try it

Search for a topic, open its subject card, update a subtopic and add a note. Reload the same browser tab to check that your changes persist.

The [dashboard hook](src/hooks/useDashboardState.js) stores progress in browser local storage. Clearing site data removes local changes. Progress does not automatically follow you to another device.

See [App.jsx](src/App.jsx) for the search, subject cards and detail view.

## Run locally

With Node.js and npm installed, run from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by the development server. Run `npm run build` to check the production build.
