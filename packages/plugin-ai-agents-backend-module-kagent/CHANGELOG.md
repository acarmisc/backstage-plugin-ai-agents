# Changelog

All notable changes to `@acarmisc/backstage-plugin-ai-agents-backend-module-kagent`
are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.3.6] - 2026-12-11

### Changed

- Aligned with Backstage 1.57 (`backend-plugin-api` `^1.12.0`, `config`
  `^1.3.11`) and AI Agents backend `^0.9.9`.

## [0.3.5] - 2026-10-11

### Added

- The A2A message carries a `metadata` object with the same structured
  contract as the AgentCore payload: always-explicit `post`, `target`,
  `project`, `model`, `mode`, `knowledge_base_ids`, `litellm_tags` and
  `trace_user_id`. Kagent agents can now tell dry-run from publish.

## [0.3.4] - 2026-10-11

### Fixed

- A per-agent `endpoint` annotation must share the configured controller
  origin; cross-origin overrides are rejected before any fetch (prompt
  exfiltration).

## [0.3.3] - 2026-10-04

### Fixed

- The published package no longer contains compiled tests, nor the
  unbundled per-file JavaScript `tsc` emitted next to the bundle (the entry
  point is the self-contained `dist/index.cjs.js`).

## [0.3.2] - 2026-10-03

### Fixed

- The module's config schema was never loaded because `package.json` had no
  `configSchema`.

### Changed

- `KagentConfig` is exported.
- New README for the npm page.

## [0.3.1] - 2026-10-03

### Security

- `authHeader` is only sent to the configured `baseUrl` origin, never to a
  per-agent `endpoint` annotation pointing elsewhere.

## [0.3.0] - 2026-10-01

### Changed

- Depend on `@acarmisc/backstage-plugin-ai-agents-backend@^0.9.0` (was
  `^0.7.0`, which under 0.x semver excluded 0.8/0.9 and made hosts on the
  current backend install a second, nested copy of it).

## [0.2.0] - 2026-09-19

### Changed

- The A2A `contextId` now carries the conversation thread id, so multi-turn
  context is preserved across invocations of the same thread.
- Requires `@acarmisc/backstage-plugin-ai-agents-backend` `^0.7.0` for the
  extended `AgentInvocationRequest` (`threadId`, `args`, `tags`).

## [0.1.0] - 2026-08-25

- Initial release: [kagent](https://kagent.dev) invocation module, calling
  the kagent controller's A2A endpoint
  (`/api/a2a/{namespace}/{agent-name}/`, JSON-RPC `message/send`) using the
  entity's `ai-agent.io/namespace` and `/runtime-handle` annotations.
  Requires `@acarmisc/backstage-plugin-ai-agents-backend` `^0.6.0` for the
  multi-runtime invoker extension point.
- Verified end-to-end against a live kagent controller (v0.9.12) on GKE: the
  A2A endpoint URL shape, JSON-RPC `message/send` request, and the Task
  `artifacts[].parts[].text` response shape all matched what this module
  sends/parses, including a real multi-turn tool-call exchange with a
  `helm-agent`.

[0.1.0]: https://github.com/acarmisc/backstage-plugin-ai-agents/releases/tag/ai-agents-backend-module-kagent@0.1.0
