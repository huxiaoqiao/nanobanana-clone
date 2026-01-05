# Repository Guidelines

本项目请始终用中文跟用户交流

## Project Structure & Module Organization

This Next.js 16 project uses the app router. `app/page.tsx` holds the primary experience while `app/layout.tsx` wires providers, fonts, and `app/globals.css`. Shared primitives live in `components/ui/*`, wrapping Radix UI widgets and Lucide icons; follow existing prop signatures when extending them to keep API parity. Cross-cutting providers such as `ThemeProvider` and toast logic sit in `components/theme-provider.tsx` and `hooks/*`, while low-level helpers (`cn`) reside in `lib/`. Place static assets inside `public/` and keep any long-form styles or CSS variables in `styles/globals.css` to avoid scattering overrides.

## Build, Test, and Development Commands
- `pnpm install` installs dependencies (pnpm is required because of `pnpm-lock.yaml`).
- `pnpm dev` runs the Next dev server with hot reloading.
- `pnpm build` produces the production bundle in `.next`.
- `pnpm start` serves the production build locally.
- `pnpm lint` executes ESLint with the Next preset; run it before every commit and treat warnings as blockers.

## Coding Style & Naming Conventions
Use strict TypeScript, functional React components, and wrap client components with "use client" at the top. Prefer Tailwind utility classes plus the `cn()` helper for conditional styling; centralize tokens in CSS variables instead of inline hex values. Follow PascalCase for component files and exported components, camelCase for hooks/utilities (`use-toast.ts`), and colocate component-specific assets beside their component. Resolve imports through the `@/*` alias and keep prop types explicit to aid IntelliSense.

## Testing Guidelines
A formal automated test suite is not present yet, so every change must at minimum include `pnpm lint` output and manual verification steps in the PR. When feasible, add component or integration tests (React Testing Library, Playwright, or Cypress) adjacent to the feature (`Component.test.tsx` or `__tests__/Component.spec.ts`). Document edge cases you exercised—drag-and-drop uploads, theme toggles, responsive layouts—and attach screenshots for UI changes.

## Commit & Pull Request Guidelines
The repo is distributed without Git history here, so default to Conventional Commits such as `feat: add layers sidebar` or `fix: debounce uploads` to keep future logs searchable. Each PR should include a concise summary, linked issue(s), screenshots or recordings for UI work, and a checklist of commands executed (lint, dev smoke test, optional build). Tag reviewers for any change touching shared UI or hooks, and highlight breaking changes or new environment variables in the description.

