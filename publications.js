/* Public Zotero group JWpublications is the sole source of this bibliography.
 * Keep this group restricted to publication metadata intended for public display.
 */
(() => {
  "use strict";
  const groupId = "6808326";
  const apiBase = "https://api.zotero.org/groups/" + groupId;
  const status = document.getElementById("publication-status");
  const list = document.getElementById("publication-list");
  const source = document.getElementById("publication-source");

  // Copy only safe citation markup; never insert fetched HTML directly into the page.
  const allowed = new Set(["DIV", "SPAN", "I", "EM", "B", "STRONG", "SUP", "SUB", "A", "BR"]);
  function copyCitation(node) {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent);
    if (node.nodeType !== Node.ELEMENT_NODE || !allowed.has(node.tagName)) return null;
    const element = document.createElement(node.tagName.toLowerCase());
    if (node.classList.contains("csl-entry")) element.className = "csl-entry";
    if (node.tagName === "A") {
      try {
        const url = new URL(node.getAttribute("href"));
        if (url.protocol === "https:" || url.protocol === "http:") element.href = url.href;
      } catch { /* Leave unsafe or invalid URLs unlinked. */ }
    }
    for (const child of node.childNodes) {
      const copy = copyCitation(child);
      if (copy) element.append(copy);
    }
    return element;
  }


  async function getAll(path, parameters = {}) {
    const records = [];
    const seen = new Set();
    for (let start = 0; ; start += 100) {
      const url = new URL(apiBase + path);
      url.search = new URLSearchParams({v: "3", format: "json", ...parameters, limit: "100", start: String(start)});
      const response = await fetch(url, {signal: AbortSignal.timeout(12000), credentials: "omit"});
      if (!response.ok) throw new Error("Zotero returned " + response.status);
      const page = await response.json();
      if (!Array.isArray(page)) throw new Error("Unexpected Zotero response");
      for (const record of page) {
        if (!record.key || seen.has(record.key)) continue;
        seen.add(record.key);
        records.push(record);
      }
      if (page.length < 100) return records;
    }
  }

  function showStatus(message) {
    status.hidden = false;
    status.textContent = message + " See the ";
    const cv = document.createElement("a");
    cv.href = "cv.pdf";
    cv.textContent = "curriculum vitae";
    status.append(cv, ".");
  }

  function render(collections, items) {
    const names = new Map(collections.map(collection => [collection.key, collection.data.name]));
    const ordered = [...names.entries()].sort((a, b) => a[1].localeCompare(b[1], "en"));
    const groups = new Map(ordered.map(([key, title]) => [key, {title, entries: []}]));
    const unfiled = {title: "Other publications", entries: []};
    const excluded = new Set(["note", "attachment", "annotation"]);
    let missing = false;
    for (const item of items) {
      if (!item.data || excluded.has(item.data.itemType)) continue;
      if (typeof item.bib !== "string") { missing = true; continue; }
      const parsed = new DOMParser().parseFromString(item.bib, "text/html");
      const entry = parsed.querySelector(".csl-entry");
      const citation = entry && copyCitation(entry);
      if (!citation) { missing = true; continue; }
      const memberships = new Set(item.data.collections || []);
      const firstGroup = ordered.find(([key]) => memberships.has(key));
      (firstGroup ? groups.get(firstGroup[0]) : unfiled).entries.push(citation);
    }
    const sections = [];
    for (const group of [...groups.values(), unfiled]) {
      if (!group.entries.length) continue;
      const section = document.createElement("section");
      section.className = "bibliography-group";
      if (ordered.length) {
        const heading = document.createElement("h3");
        heading.textContent = group.title;
        section.append(heading);
      }
      section.append(...group.entries);
      sections.push(section);
    }
    list.replaceChildren(...sections);
    if (missing) showStatus("Some publications could not be formatted.");
    else if (!sections.length) showStatus("No publications have been added to the Zotero library yet.");
    else status.hidden = true;
  }

  async function loadPublications() {
    status.textContent = "Loading publications…";
    const link = document.createElement("a");
    link.href = "https://www.zotero.org/groups/6808326/jwpublications/library";
    link.textContent = "Zotero publication library";
    source.append("Source: ", link);
    source.hidden = false;
    try {
      const [collections, items] = await Promise.all([
        getAll("/collections"),
        getAll("/items/top", {
          include: "data,bib", style: "apa-cv", linkwrap: "1", locale: "en-US",
          sort: "date", direction: "desc"
        })
      ]);
      render(collections, items);
    } catch (error) {
      console.warn("Publication list could not be loaded:", error);
      showStatus("The publication list is temporarily unavailable.");
    }
  }
  loadPublications();
})();
