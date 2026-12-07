<p align="center"><img src=".github/brand/logo-icon.png" width="120" alt="oss-project-website logo"></p>

<h1 align="center">oss-project-website</h1>

<p align="center"><strong>Help your AI assistant build a great website for your open-source project.</strong></p>

This is a *skill*: a set of instructions an AI assistant like Claude can follow. Install it, then just ask:

> "Redesign our project's website."

The assistant then works like an experienced web team. It plans first, asks you the questions that matter, builds the site step by step, checks its own work, and gives you everything you need to launch.

## Who it's for

- **Maintainers** who need a new website, or a better one, but have no web team.
- **Community and DevRel folks** who look after a project's site.
- **Foundations** that care for many project websites.

You don't need to be a web developer. The assistant does the building; you make the decisions.

## What you get

1. **A plan:** what your site needs, based on what your current site already has.
2. **A design you choose:** the assistant shows 2–3 options, and you pick one.
3. **A working website:** on WordPress, where anyone can edit text and images without code, or as a static site.
4. **Checked quality:** looks right on phones and laptops, loads fast, easy to find on Google and AI assistants, no broken links.
5. **A launch guide:** step-by-step instructions for whoever puts the site live, including how to undo it if needed.

## How it works

The assistant follows **8 steps**, and checks with you before moving on:

**Understand** the current site → **Plan** the pages → **Pick** a design → **Build** the design → **Build** the website → **Move** the content → **Check** everything → **Launch**

Along the way it sticks to a few simple rules:
- It never makes up facts or numbers.
- It never builds things you didn't ask for.
- It always tells you honestly what it tested and what it didn't.

## Get started

**1. Install it** (for Claude Code):

```sh
git clone https://github.com/saurabhmahawar/oss-project-website ~/.claude/skills/oss-project-website
```

Using another Claude app? Download this repo as a ZIP and upload it where your app supports custom skills.

**2. Ask for what you need.** For example:

- *"Redesign our project's website."*
- *"Add an events page in the same design as the rest of the site."*
- *"Check our website before we launch."*
- *"Is our site set up well for Google and AI search?"*

That's it. The assistant uses the skill automatically.

## What's in this repo

| Folder / file | What it is |
|---|---|
| `SKILL.md` | The main instructions the assistant reads |
| `references/` | Detailed guides for each step, from planning to launch |
| `scripts/` | Small tools that check a website ([how to use them](scripts/README.md)) |
| `templates/` | Ready-to-fill files, like the launch guide |
| `tests/` | Tests for the checking tools |

## Where it comes from

This skill comes from a real redesign of a foundation-hosted open-source project's website. Everything that went wrong along the way became a lesson the assistant now avoids ([lessons learned](references/lessons-learned.md)).

## Contributing

Ideas and improvements are welcome, especially lessons from your own project. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[Apache 2.0](LICENSE): free to use, change and share.
