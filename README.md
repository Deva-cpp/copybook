# Copybook

Eight short JavaScript and Python recipes. Some need a package, and some of those packages are old. Before the
assistant tells you to install one, it asks [Import Duty](https://github.com/Deva-cpp/import-duty) to check it.

Copybook is a small demonstration of two agentic websites that work together: a site that recommends packages, and
a site that checks them. It is an open agentic website for the
[Worldwide Agentic Web MVP profile 0.3](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md).

## What happens when you ask

1. You ask for a recipe. Copybook's agent, `copybook_guide`, reads the recipes on this page.
2. Before it gives you an install command, it wants to ask Import Duty. A card shows you the site and the exact
   request. Nothing has been sent yet.
3. If you agree, your browser loads Import Duty's published agent and runs it here, with your AI key. Import Duty's
   own code checks the package in a hidden frame on its own address, and the fixed rules give the verdict.
4. Copybook's agent passes the verdict on. On hold, it does not give you the install command.

## Linked site: Import Duty

- The address is in three places: `copybook.hocon`, `agent-manifest.json` and `index.html`. Change them together with
  `node scripts/connect.mjs <address>`, then build the network again.
- The card shows the first 140 characters of the request. **Always allow** skips the card for Import Duty until you
  reload the page.
- A request holds a registry and package names. The assistant is told never to add personal details, but the runtime
  does not filter it, so read the card.
- Import Duty never gets your AI key or the chat. It shares one read-only action, `inspect_package`. A call costs more
  tokens than the card estimates.

## Run both sites

You need Node.js 22 or newer, and copies of [agentic-web](https://github.com/cognizant-ai-labs/agentic-web) and
Import Duty. Use the two host names below. On one host name, the runtime's local cookie, with your key in it, would
reach the other site.

```shell
node scripts/connect.mjs http://127.0.0.1:8090/
node <agentic-web>/skills/agentify-website/scripts/build_network.mjs copybook.hocon --manifest agent-manifest.json
node <agentic-web>/skills/agentify-website/scripts/serve_site.mjs <import-duty> --port 8090 --open-as 127.0.0.1
node <agentic-web>/skills/agentify-website/scripts/serve_site.mjs . --port 8091 --open-as localhost
```

Open http://localhost:8091/. The recipes work at once. The assistant needs your own AI provider key, which you add
under **AI model settings**. Use a key with a low spending limit, and select **Delete setup** when you finish.

Test it with `node --test "tests/*.test.mjs"`.

MIT licence. `runtime/` is from agentic-web under its own licence (`runtime/LICENSE.txt`).
