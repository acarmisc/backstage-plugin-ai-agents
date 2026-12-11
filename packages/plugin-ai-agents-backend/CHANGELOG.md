# Changelog

All notable changes to `@acarmisc/backstage-plugin-ai-agents-backend` are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.9.10] - 2026-12-11

### Changed

- Backstage 1.57 dependencies: `backend-plugin-api` `^1.12.0`,
  `plugin-permission-common` `^0.9.13`, and updated catalog/config/errors
  packages.
- Kept `@acarmisc/backstage-plugin-litellm-backend` on `^0.14.0`; 0.38/0.39
  are not API-compatible yet (see `AGENTS.md`).

## [0.9.9] - 2026-10-11

### Fixed

- Review routes (`POST`/`GET /reviews/:ref`) now require the
  `ai-agent.history.read` permission; they were open to any catalog reader.
- Permission checks fail closed when the permissions service is not wired
  (previously allow-all), with a startup warning.
- Invocation input is capped: prompt at 20000 chars, `values` at 50 keys,
  `threadId` to a 128-char allowlist charset, JSON bodies at 100kb.
- Stored invocation history is capped: error text at 2000 chars, success
  responses at 20000 chars (the full response is still served).
- History/review `limit` values clamp to a minimum of 1; internal
  DB/LiteLLM error details are redacted from client responses.
- `/statuses` probes at most 8 agents concurrently; `/activity` fans out at
  12; spend aggregates are cached for 60s.
- Off-allowlist avatars answer 404 instead of redirecting (open redirect);
  the fallback avatar cache is capped at 500 entries.

## [0.9.8] - 2026-10-04

### Fixed

- The published package no longer contains compiled tests, nor the
  unbundled per-file JavaScript `tsc` emitted next to the bundle (the entry
  point is the self-contained `dist/index.cjs.js`).

## [0.9.7] - 2026-10-04

### Added

- `GET /activity` includes each agent's `avatarUrl` (`ai-agent.io/avatar`),
  so the Activity page can render avatars.

## [0.9.6] - 2026-10-04

### Changed

- The avatar proxy is on by default, and without an
  `ai-agents.avatarProxy.allowlist` it fetches from the hosts of the
  configured `integrations`. Avatars stored in a private GitLab (or GitHub)
  repository now render without extra configuration; previously they showed
  initials unless `avatarProxy` was enabled and allowlisted by hand. Set
  `avatarProxy.enabled: false` to restore the old behavior.
- `avatarProxy.maxBytes` defaults to 2 MiB (was 512 KiB), so typical JPEG
  avatars are no longer rejected.
- The backend logs the avatar proxy's effective allowlist at startup.

## [0.9.5] - 2026-10-03

### Changed

- The `ai-agents.invocations.agentCore` and `ai-agents.invocations.kagent`
  config keys are no longer declared by this package; the AgentCore and kagent
  modules declare their own (update the modules together with this package).
- `RouterOptions` is exported.
- New README for the npm page: configuration, permissions, routes and the
  extension point.

## [0.9.4] - 2026-10-03

### Security

- Catalog reads now run on behalf of the calling user (`httpAuth`
  credentials) instead of the plugin's own service identity, so the
  catalog's read permissions decide which agents a user can probe, invoke,
  review or inspect. `GET /status/:ref` no longer answers from the cache
  before that check.
- `GET /avatar/:ref` sends `Content-Security-Policy: default-src 'none'; sandbox`
  and `X-Content-Type-Options: nosniff`, so a proxied SVG opened directly
  from the app's origin cannot run script.
- `POST /invocations/:ref` keeps only string form values.

### Fixed

- `GET /runs/:ref`, `/runs/:ref/:runId` and `/insights/:ref` answer 502
  when the catalog read fails instead of leaving the request hanging.
- Health probes no longer buffer the whole response body.

### Removed

- Unused `InvocationStore.get` and `ProbeResult.snippet`.

### Changed

- `avatarProxy` is now declared in `config.d.ts`.

## [0.9.3] - 2026-10-03

### Added

- `GET /insights/:entityRef?hours=N` and the optional
  `TelemetryProvider.getInsights(telemetryId, hours)`: per-agent totals,
  p50/p95 duration, hourly run histogram and top tools with error rates.
  `501` when the provider does not implement it.

## [0.9.2] - 2026-10-03

### Added

- `registerTelemetryProvider` extension point and a `TelemetryProvider`
  contract (`getRuns`, `getRunTimeline`) so any OTel store can feed run
  timelines. Routes: `GET /runs/:entityRef`, `GET /runs/:entityRef/:runId`
  and the fleet-wide `GET /activity`.

### Fixed

- Catalog lookups made by the new routes carry the plugin service token.

## [0.9.1] - 2026-10-01

### Fixed

- Avatar proxy strips credential query params (`token`, `private_token`,
  `job_token`, `access_token`, `auth_token`) from avatar URLs before fetching,
  so pasted `?token=` links no longer reach the `UrlReader`, the cache key or
  the logs; the integrations' credentials are used instead.

## [0.8.1] - 2026-09-27

### Fixed

- Avatar proxy rewrites GitLab `/-/raw/` URLs to their equivalent `/-/blob/`
  form before fetching. Backstage's GitLab `UrlReader` rejects `/-/raw/`
  paths ("Url path must include /blob/"), so every annotated avatar using
  the raw links from GitLab's UI failed, negative-cached, and fell back to
  initials. Cache keys use the normalized form so both spellings share one
  entry; redirects still serve the original URL.

## [0.8.0] - 2026-09-25

### Added

- Avatar proxy (`GET /api/ai-agents/avatar/:entityRef`, opt-in via
  `ai-agents.avatarProxy`): fetches agent avatars through the integrations'
  credentials (e.g. the GitLab token) so private-repo images render, with
  allowlist gating, content sniffing, size limits, ETag revalidation, and
  positive + negative caching.

## [0.7.1] - 2026-09-19

### Fixed

- Register `aiAgentsPermissions` with `coreServices.permissionsRegistry`.
  Without it the `ai-agent.invoke` / `ai-agent.history.read` permissions were
  invisible to the RBAC backend, so they could not be granted in the `/rbac`
  UI and every invocation was denied with "not authorized to invoke this
  agent". Mirrors what the LiteLLM backend plugin already does.

## [0.7.0] - 2026-09-19

### Added

- Invocations now carry a **conversation thread**. `POST /invocations/:ref`
  accepts an optional `threadId` (a new one is minted when omitted) and
  returns it; the request's `sessionId` is derived from it deterministically,
  so every turn of a conversation maps to the same AgentCore session. The
  thread also becomes a `session:<threadId>` cost tag, and both `threadId`
  and `post` are persisted on the invocation record (migration
  `20260919120000_add_invocation_thread`).
- `GET /invocations/:ref/spend` returns LiteLLM spend attributed to a thread
  (`?thread=`) or to the whole agent, read from the LiteLLM instance the
  `litellm.*` config points at. Answers 501 when LiteLLM is not configured.

### Changed

- **BREAKING:** `AgentInvocationRequest` gained `threadId`, `args`, `tags`
  and `traceUserId`. `args` carries the structured agent inputs (`target`,
  `project`, `post`, `model`, `knowledgeBaseIds`, `mode`) that the agent
  entrypoint reads directly, instead of only the rendered prompt.
- `post` is now always sent explicitly and **defaults to false** (dry-run).
  Previously it was never sent, and agent entrypoints default an omitted
  `post` to true — a "dry-run" selection could post real feedback.
- `POST /invocations/:ref` also accepts a free-text `prompt` for follow-up
  turns and a boolean `post` override.
- `makeSessionId` was replaced by `normalizeSessionId` / `makeThreadId`.

## [0.6.0] - 2026-08-25

### Changed

- **BREAKING:** the invoker extension point now supports multiple runtimes
  side by side. `AiAgentsExtensionPoint.setInvoker(invoker)` was replaced
  with `registerInvoker(runtime, invoker)`, keyed by the same string used
  in the entity's `ai-agent.io/runtime` annotation (e.g.
  `bedrock-agentcore`, `kagent`). `POST /invocations/:ref` now dispatches
  to the invoker matching the entity's `runtime` annotation; when an
  entity omits it and exactly one provider module is installed, that
  single invoker is still used, so existing single-runtime setups are
  unaffected. `RouterOptions.invoker` was replaced with
  `invokers: Map<string, AgentInvoker>` accordingly.

### Added

- `AgentTarget.namespace`, resolved from a new `ai-agent.io/namespace`
  annotation, for runtimes that address agents by namespace + name (e.g.
  kagent) rather than region + ARN.

## [0.5.0] - 2026-08-24

### Security

- The probe allowlist (`ai-agents.probeAllowlist`) now defaults to **deny**
  when empty, instead of allowing any http(s) URL. Catalog-controlled probe
  URLs reaching the backend server-side is an inherent SSRF-shaped surface;
  an empty allowlist previously meant "probe anything."
- Fixed the allowlist's glob matcher testing patterns against the full URL
  string in addition to the origin, which let a pattern like
  `https://example.com*` also match `https://example.com.evil.com`.
  Matching is now origin-only with dot-bounded wildcard expansion.
- Added permission checks (`ai-agent.invoke`, `ai-agent.history.read`) on
  `POST /invocations/:entityRef` and `GET /invocations/:entityRef` — both had
  no authorization at all. When no permission policy is configured, checks
  default to allow (standard Backstage behavior), so this is backward
  compatible.
- `userRef()` silently swallowed credential-resolution errors, turning a
  failed lookup into an untraceable anonymous invocation. Now logged at
  `warn`.

### Changed

- **BREAKING:** the annotation namespace moved from `ai-agent.acarmisc.org/*`
  to `ai-agent.io/*`. Existing entities keep working unchanged via a
  per-key legacy fallback.
- `InvocationStore` and `ReviewStore` no longer do ad-hoc
  `hasTable`/`createTable` checks at router construction — both tables are
  now managed via real knex migrations (`migrations/`), which track applied
  migrations and use a DB-level lock, making concurrent replica boots safe.

### Fixed

- `config.d.ts` declared the `invocations` config block at the `Config`
  root; the code has always read it nested under `ai-agents`. The schema
  now matches what's actually read.
- `GET /statuses` accepted an unbounded `refs` list and probed every one
  concurrently — now rejects with 400 past 200 refs.
- The in-memory status cache grew forever with no eviction. Added a bounded
  FIFO eviction (2000 entries).

### Added

- `engines.node: ">=20"`.

## [0.4.0] - 2026-08-23

- Added 0-5 star reviews with comments for AI agents (persisted alongside
  invocation history).

## [0.3.0] - 2026-08-23

- Added real agent invocations via a pluggable `AgentInvoker` extension
  point, with the AgentCore module as the first provider.

## [0.2.1] - 2026-07-30

- Added `repository` and `homepage` fields to `package.json`.

## [0.2.0] - 2026-07-25

- Added the entity-page Agent Overview card, plus docs.

## [0.1.1] - 2026-07-25

- Initial release: AI Agents Backstage plugin (frontend + backend).

[0.6.0]: https://github.com/acarmisc/backstage-plugin-ai-agents/compare/ai-agents-backend@0.5.0...ai-agents-backend@0.6.0
[0.5.0]: https://github.com/acarmisc/backstage-plugin-ai-agents/compare/ai-agents-backend@0.4.0...ai-agents-backend@0.5.0
[0.4.0]: https://github.com/acarmisc/backstage-plugin-ai-agents/compare/ai-agents-backend@0.3.0...ai-agents-backend@0.4.0
[0.3.0]: https://github.com/acarmisc/backstage-plugin-ai-agents/compare/ai-agents-backend@0.2.1...ai-agents-backend@0.3.0
[0.2.1]: https://github.com/acarmisc/backstage-plugin-ai-agents/compare/ai-agents-backend@0.2.0...ai-agents-backend@0.2.1
[0.2.0]: https://github.com/acarmisc/backstage-plugin-ai-agents/compare/ai-agents-backend@0.1.1...ai-agents-backend@0.2.0
[0.1.1]: https://github.com/acarmisc/backstage-plugin-ai-agents/releases/tag/ai-agents-backend@0.1.1
