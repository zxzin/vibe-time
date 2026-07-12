# VibeTiming: GitHub Marketplace + Sites

## Product split

- **Codex plugin:** a lightweight launcher. Mention VibeTiming and the arcade opens in the Codex side browser.
- **ChatGPT Site:** the live game surface and zero-install edition. Open the URL in Codex or any supported browser.
- **Shared game source:** `games/` contains independent game modules; `packages/arcade-core/` contains the shell. One build emits identical plugin and Site arcades.

## Why both surfaces matter

The Site removes installation friction and gives the project a link for demos, testing, support, and discovery. The plugin preserves the core product promise: invoke the arcade from the Codex conversation and keep it close to the coding task. A Site alone cannot replace plugin mention/invocation behavior.

## Infrastructure

Version 1 needs no owned server. The launcher opens the Site, which is hosted by ChatGPT Sites and uses browser-local storage. There are no accounts, external APIs, D1 databases, or R2 buckets. The repository keeps a local MCP implementation only for development and offline preview.

Add hosted persistence only if a later version needs cross-device profiles, global leaderboards, shared challenges, or user-generated content. Those features can use Sites-managed storage without changing the three core games.

## Release flow

1. Change a game module or the shared arcade core.
2. Validate the launcher plugin and direct game links.
3. Build the Site; its prebuild step syncs the shared arcade automatically.
4. Deploy the Site so game changes are immediately available.
5. Release a new GitHub Marketplace plugin version only when launcher metadata or behavior changes.

## Current public Site

https://coding-breaks-arcade.zinxoory.chatgpt.site

## Official references

- https://help.openai.com/en/articles/20001339
- https://openai.com/index/codex-for-every-role-tool-workflow/
