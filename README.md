# Subhaan’s portfolio

[View the portfolio](https://subhaan077.github.io/) · [GitHub profile](https://github.com/subhaan077)

A static site built with HTML, CSS and JavaScript modules. The gallery filters 91 screenshots by project and layout, with a separate theme selector for Hisaab. The URL preserves each selection. Open a preview and use the arrow keys to browse or Escape to close.

- [Cutie’s Craft](https://github.com/subhaan077/cuties-craft) covers a guest shopping journey and a studio catalog.
- [Hisaab](https://github.com/subhaan077/hisaab) follows a shared bill through a partial payment and a month-end transfer.

The two case studies include silent videos with HTML transcripts. The [Contrast Pair](https://github.com/subhaan077/contrast-pair) demo uses its compiled ES module in contrast.mjs. Tests check theme contrast, local assets and page anchors.

## Local development

Serve the repository root with a static HTTP server such as `python -m http.server 8000 --bind 127.0.0.1`. Open `http://127.0.0.1:8000`. No build step or API keys are required.

Run `node --test gallery.test.mjs site.test.mjs` with Node 22 or later to check the gallery against the published files and test preview navigation.

GitHub Pages serves the root of the main branch. This repository contains the portfolio implementation and public screenshots. Both application codebases are private.
