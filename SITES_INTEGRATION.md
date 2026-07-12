# VibeTiming: Plugin + Sites + GitHub

## Product split

- **Codex plugin:** the native entry point. Mention VibeTiming, call `open_arcade`, and play inside Codex without leaving the task.
- **ChatGPT Site:** the zero-install demo and shareable edition. Open a URL in the Codex browser sidebar or any supported browser.
- **Shared game source:** `games/` contains independent game modules; `packages/arcade-core/` contains the shell. One build emits identical plugin and Site arcades.

## Why both surfaces matter

The Site removes installation friction and gives the project a link for demos, testing, support, and discovery. The plugin preserves the core product promise: invoke the arcade from the Codex conversation and keep it close to the coding task. A Site alone cannot replace plugin mention/invocation behavior.

## Infrastructure

Version 1 needs no owned server. The plugin runs a local stdio MCP server and saves progress locally. The Site is hosted by ChatGPT Sites and uses browser-local storage. There are no accounts, external APIs, D1 databases, or R2 buckets.

Add hosted persistence only if a later version needs cross-device profiles, global leaderboards, shared challenges, or user-generated content. Those features can use Sites-managed storage without changing the three core games.

## Release flow

1. Change a game module or the shared arcade core.
2. Validate the local plugin.
3. Build the Site; its prebuild step syncs the shared arcade automatically.
4. Release a new plugin version for native Codex users.
5. Save and deploy a new Sites version for URL users.

## Current private Site

The existing Coding Breaks preview will be replaced by the public VibeTiming release after final release validation.

## Official references

- https://help.openai.com/en/articles/20001339
- https://openai.com/index/codex-for-every-role-tool-workflow/
