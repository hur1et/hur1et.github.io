# Julius Weiske — academic website

A minimal static, English-language academic profile and bibliography hosted on GitHub Pages.

## Maintenance

1. Edit `index.html` for current affiliation, research areas, software and contact details.
2. Replace `cv.pdf` when the public CV is updated.
3. Edit `style.css` for presentation. No build step or external frontend dependencies are required.
4. Use a branch and pull request to review changes before merging to `main`.

## Zotero publication list

The dedicated `publications.html` page uses a dynamically generated contents list and displays the successful API retrieval date. The [JWpublications group](https://www.zotero.org/groups/6808326/jwpublications/library) is the source of the publication list. It is a public group with closed membership and public library reading enabled. Add only publication metadata intended for display; do not copy private notes or unpublished work.

Create collections in Zotero using the headings you want on the website (for example Journal Articles, Book Chapters, Research Reports, Conference Contributions). Collections appear automatically, in alphabetical order; empty categories are omitted. An item in multiple collections appears once, in the first matching category. Items without a collection appear under Other publications (or without a category heading when there are no collections).

The loader reads paginated Web API v3 collection metadata and top-level items with `include=data,bib`, `style=apa-cv`, `linkwrap=1`, `locale=en-US`, `sort=date` and `direction=desc`. Zotero formats the entries; entries retain newest-first date order within each category. Notes, annotations and attachments are excluded. The public PDF CV remains available on errors and when the group is empty. No API credentials are required or stored.

References: [Zotero groups](https://www.zotero.org/support/groups), [Web API v3](https://www.zotero.org/support/dev/web_api/v3/basics), [APA CV CSL](https://github.com/citation-style-language/styles/blob/master/apa-cv.csl).

## Preview locally

Run `python3 -m http.server 8000` from the repository root and visit `http://localhost:8000`. Verify navigation, layout at mobile and desktop widths, PDF link, and citation formatting, empty collections and the error fallback.
