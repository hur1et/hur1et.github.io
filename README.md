# Julius Weiske — academic website

A static, English-language academic profile hosted on GitHub Pages.

## Maintenance

1. Edit `index.html` for current affiliation, research areas, software and contact details.
2. Replace `cv.pdf` when the public CV is updated.
3. Edit `style.css` for presentation. No build step or external frontend dependencies are required.
4. Use a branch and pull request to review changes before merging to `main`.

## Zotero publication list

The website is prepared for a public, closed-membership Zotero group with public library reading enabled. In `publications.js`, set the numeric `groupId` and add a title and eight-character collection key for each public publication category, in the intended display order. Only explicitly configured collections are requested; do not include private reading notes or unpublished work.

The loader uses the Zotero Web API v3 collection items/top endpoint, with `format=bib`, `style=apa-cv`, `linkwrap=1` and `locale=en-US`. Zotero formats citations and orders them newest first within each category. Empty categories are omitted. On errors or before configuration, the public PDF CV remains available. No API credentials are required or stored. The formatted bibliography endpoint has a limit of 150 items per request; revisit the retrieval approach if a collection grows beyond this.

References: [Zotero groups](https://www.zotero.org/support/groups), [Web API v3](https://www.zotero.org/support/dev/web_api/v3/basics), [APA CV CSL](https://github.com/citation-style-language/styles/blob/master/apa-cv.csl).

## Preview locally

Run `python3 -m http.server 8000` from the repository root and visit `http://localhost:8000`. Verify navigation, layout at mobile and desktop widths, PDF link, and (after configuring Zotero) citation formatting, empty collections and the error fallback.
