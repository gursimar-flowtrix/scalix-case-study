# ScalixAI case studies

A static site: one listing page and 14 case study pages. Plain HTML, CSS and JavaScript, no build step.

| Path | What it is |
| --- | --- |
| `index.html` | Listing of all case studies |
| `<name>.html` | One case study, for example `linq.html`, served at `/linq` |
| `css/base.css` | Colours, type, buttons, navigation, footer |
| `css/listing.css` | Listing page |
| `css/case.css` | Case study pages |
| `js/motion.js` | [Motion](https://motion.dev), the library behind the animations |
| `js/listing.js`, `js/case.js` | Behaviour of the two page types |
| `assets/` | Photos, logos and fonts |

## Layout grid

Every page sits on the same grid: 12 columns, 4 on phones. Press `G`, or add `?grid` to the address, to see it.

## Hosting on Vercel

Import the repository and deploy. No framework, build command or output folder is needed. Every push to `main` then deploys on its own.

The pages carry a `noindex` tag so that search engines skip this preview. Remove that line from each HTML file before using the site on the real domain.

## Running it locally

```bash
npx serve
```
