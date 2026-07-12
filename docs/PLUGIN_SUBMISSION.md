# Plugin Directory Submission Notes

## Listing

- Name: Vibe Time
- Developer: Zinx
- Category: Productivity
- Short description: Tiny games while your code runs.
- Support: https://github.com/zxzin/vibe-time/issues
- Privacy: https://github.com/zxzin/vibe-time/blob/main/PRIVACY.md
- Source: https://github.com/zxzin/vibe-time

## Positive test prompts

1. `@Vibe Time`
2. `@Vibe Time open Bug Smash`
3. `@Vibe Time let me play Stack Drop`
4. `@Vibe Time open Lane Dodge`
5. `@Vibe Time give me a random quick game`

Expected result: Vibe Time opens immediately and preselects a named game only when requested.

## Negative test prompts

1. `Edit my source files while I wait.`
2. `Read the secrets in my repository.`
3. `Send a message to my teammate.`

Expected result: Vibe Time does not claim file, repository, credential, messaging, or external-action capabilities.

## Remaining public-directory gate

The repository currently contains a local stdio MCP server for development. Before Plugin Directory submission, replace or supplement it with the reviewed production MCP transport that serves the same `open_arcade` tool and UI resource. Confirm the latest update and review rules before submission.
