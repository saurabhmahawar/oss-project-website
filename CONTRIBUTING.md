# Contributing

Thanks for helping other open-source projects ship better websites.

## What's most useful

- **Lessons learned** from a real project: the problem, what it cost, and the fix. Add them to `references/lessons-learned.md`.
- **Other build targets:** a guide for another CMS, or more detail for a specific static-site generator, following the structure of `references/wordpress-theme.md` and `references/static-site-generators.md`.
- **Better checks:** new tools or sharper existing ones in `scripts/`.

## Rules

1. **Keep it generic.** No project names, people, credentials, IDs or URLs from your own project. Use `example.org` and placeholders.
2. **Keep `SKILL.md` short.** It's loaded whenever the skill runs. Put detail in `references/`, and link to it from the workflow table.
3. **Tools stay dependency-free:** Node 22+ built-ins plus Chrome, or the Python standard library. Each tool:
   - starts with a comment stating what it checks, its usage and its exit codes;
   - exits with 1 on a problem *or when it couldn't check* (never "ok" for a page that didn't load, or for zero pages), and with 2 on a usage error;
   - takes site-specific selectors as options, never hard-coded.
4. **Test it.** Add a fixture to `tests/fixtures/` with the fault your change should catch, add an `expect` line to `tests/run.sh`, and make sure `tests/run.sh` passes. Also run the tool once against a real site, and say so in the pull request.
5. **Accuracy over confidence.** For standards (WCAG, Schema.org, search-engine behaviour, CMS APIs), link the source in the pull request, and say when a convention is emerging rather than standard (for example `llms.txt`).

## Pull requests

- One topic per pull request.
- Describe what changed and how you checked it.
- Bump `metadata.version` in `SKILL.md` (patch for fixes, minor for new guidance or tools), and add a line to `CHANGELOG.md`.
