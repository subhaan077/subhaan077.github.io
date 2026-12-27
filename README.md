# Abdul Subhaan’s portfolio

[Live portfolio](https://subhaan077.github.io/) · [Portfolio editor](https://subhaan077.github.io/editor.html) · [GitHub](https://github.com/subhaan077)

![Subhaan, full-stack developer](images/card.jpg)

I build web and Android software in Pakistan. Use the dropdown or previous and next buttons to browse projects. Each selection has a link you can share.

- [Cutie’s Craft](https://subhaan077.github.io/craft.html) follows a customer building a crochet gift box and checking delivery costs.
- [Hisaab](https://subhaan077.github.io/hisaab.html) shows how roommates can split expenses, record a partial payment and carry an unpaid balance forward.
- [Common Hour](https://subhaan077.github.io/common-hour/) finds a meeting time across time zones. Try the local demo or run the [Node.js and SQLite version](https://github.com/subhaan077/common-hour) for shared polls.
- [Contrast Pair](https://subhaan077.github.io/?project=contrast#work) tests a pair of colours against WCAG thresholds before rounding the displayed ratio. [JavaScript source](https://github.com/subhaan077/contrast-pair)

The two case studies include silent videos with written walkthroughs. The gallery contains 91 phone and desktop screenshots, including light and dark Hisaab views. Use a swipe or arrow keys to move through a preview and Escape to close it.

## Update projects and skills

1. [Portfolio editor](https://subhaan077.github.io/editor.html) kholo. Kisi entry ka naam click karke usay edit karo ya **+ Add project** / **+ Add skill** chuno.
2. Star wale fields bharo. Technologies ko commas se alag likho. **↑ Up** aur **↓ Down** se order badlo. Pehla project website par pehle dikhega.
3. Screenshot optional hai. [Images folder mein upload](https://github.com/subhaan077/subhaan077.github.io/upload/main/images) karke commit karo aur editor mein `images/my-project.webp` jaisa path likho. Public HTTPS image link bhi chalega. Image khaali ho to naam ka pehla letter dikhega.
4. **Preview** se check karo. **Back to editor** se wapas aao. Draft isi tab mein rehta hai. Tab band karne se pehle **Download JSON** se backup le sakte ho.
5. **Copy JSON** dabao, phir **[Edit on GitHub](https://github.com/subhaan077/subhaan077.github.io/edit/main/portfolio.json)** kholo. File ke andar click karke saara text select karo aur paste karo. Changes check karke **Commit changes** se `main` par save karo.
6. [GitHub Actions](https://github.com/subhaan077/subhaan077.github.io/actions) mein Pages deployment complete hone ke baad live site check karo. Editor mein **Reload published data** se latest version kholo. Is se local draft hat jayega.

Only accounts with write access can publish. The editor uses the current browser tab for drafts and never asks for a GitHub token. Use public links and sanitised screenshots. Both application codebases are private.

## Development

This is a static site built with HTML, CSS and JavaScript modules. GitHub Pages serves the root of `main`. No build step is required.

- **Content** lives in [portfolio.json](portfolio.json). Keep the built-in IDs `craft`, `khata` and `contrast` stable for gallery links and the interactive checker. The editor generates IDs for new entries.
- **Validation** in [content.mjs](content.mjs) runs in the editor, public site and tests. Gallery metadata lives in [gallery.mjs](gallery.mjs).
- **Motion** follows the user's reduced-motion preference. Anton, DM Sans and IBM Plex Mono are hosted locally with their licences in [fonts/](fonts/).

Serve this directory with `python -m http.server 8000 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:8000/). To run the checks with Node.js 24, use

```sh
node --check site.js
node --check editor.js
node --test gallery.test.mjs site.test.mjs
```
