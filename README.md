# r4ai.dev

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                    | Action                                           |
| :------------------------- | :----------------------------------------------- |
| `mise install`             | Installs Node.js, pnpm and Typst (OG images)     |
| `pnpm install`             | Installs dependencies                            |
| `pnpm run dev`             | Starts local dev server at `localhost:3000`      |
| `pnpm run build`           | Build your production site to `./dist/`          |
| `pnpm run preview`         | Preview your build locally, before deploying     |
| `pnpm run storybook`       | Start Storybook at `localhost:6006`              |
| `pnpm run build-storybook` | Build Storybook to `./storybook-static/`         |
| `pnpm run test:ci:unit`    | Run source, integration, and CI safeguard tests  |
| `pnpm run test:coverage`   | Measure source unit-test coverage                |
| `pnpm run test:vrt:unit`   | Test the Storybook VRT lifecycle and workflow    |
| `pnpm run test:vrt`        | Compare Storybook visual snapshots               |
| `pnpm run test:vrt:update` | Capture Storybook visual snapshots               |
| `pnpm run lint:fix`        | Run ESLint on the `./src/` directory             |
| `pnpm run format`          | Run Prettier on the `./src/` directory           |
| `pnpm run check`           | Run astro check and type-check this project      |
| `pnpm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `pnpm run astro -- --help` | Get help using the Astro CLI                     |
