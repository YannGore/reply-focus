# reply-focus

A Claude Code mod for the terminal that makes Claude's replies easy to find and keeps tool work quiet.

- **Replies** get a green bar down their left edge, beside the words only.
- **Tool calls** are drawn as one dim line each, such as `· Bash  Run the tests  · 42 lines`, with their output folded away.
- **Nothing is lost:** ctrl+o (the full transcript) and `--verbose` still show every call in full. Errors and interrupted calls keep Claude Code's own red rows, and questions and plan prompts are left alone.

It changes the terminal only. The desktop and mobile apps draw as before.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install reply-focus --marketplace YannGore/reply-focus
```

Answer `y` to add the marketplace, then pick a scope (user is first; press Enter).

From a shell:

```
claude plugin install reply-focus --marketplace YannGore/reply-focus
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `YannGore/reply-focus`, then Add plugin.

## Changing the colour

The bar colour is `BAR_COLOR` at the top of `hooks/register.tsx`. It takes a hex colour or a Claude Code theme key such as `claude` or `success`. A theme key follows your terminal's ANSI palette, so check what your scheme puts in that slot: in Rosé Pine, for example, "green" is a pale cyan.
