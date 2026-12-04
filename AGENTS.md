## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Brief

Before working on any section or area of the page, read `docs/brief.md`. It holds the general rules and the instructions for each section and area.

## Design snapshot

Before building or styling any section, read `docs/design/README.md`: the frozen Figma design (layout, sizes, colors, type, copy, asset map), with per-section layer dumps in `docs/design/snapshot/` and assets in `src/assets/`. Take every design value from the snapshot. Figma MCP has a small free call limit: call it only when the snapshot lacks something, and ask the user first.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for `Geniecko/sollux-landing`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
