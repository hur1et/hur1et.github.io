/* Set the public group ID and collection keys once the Zotero library is ready.
 * Only explicitly selected collections are published; personal libraries are never queried.
 */
(() => {
  "use strict";
  const config = {
    groupId: null,
    collections: [
      // { title: "Journal Articles", key: "YOURKEY1" },
      // { title: "Book Chapters", key: "YOURKEY2" }
    ]
  };
  const status = document.getElementById("publication-status");
  const list = document.getElementById("publication-list");
  const source = document.getElementById("publication-source");
  if (!/^\d+$/.test(String(config.groupId)) || !config.collections.length) return;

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

  async function getCollection(collection) {
    if (!/^[A-Z0-9]{8}$/.test(collection.key)) throw new Error("Invalid collection key");
    const api = new URL("https://api.zotero.org/groups/" + config.groupId + "/collections/" + collection.key + "/items/top");
    api.search = new URLSearchParams({v: "3", format: "bib", style: "apa-cv", linkwrap: "1", locale: "en-US"});
    const response = await fetch(api, {signal: AbortSignal.timeout(12000), credentials: "omit"});
    if (!response.ok) throw new Error("Zotero returned " + response.status);
    const parsed = new DOMParser().parseFromString(await response.text(), "text/html");
    const entries = [...parsed.querySelectorAll(".csl-entry")].map(copyCitation).filter(Boolean);
    if (!entries.length) return null;
    const group = document.createElement("section");
    group.className = "bibliography-group";
    const heading = document.createElement("h3");
    heading.textContent = collection.title;
    group.append(heading, ...entries);
    return group;
  }

  async function loadPublications() {
    status.textContent = "Loading publications…";
    const results = await Promise.allSettled(config.collections.map(getCollection));
    const groups = results.filter(result => result.status === "fulfilled" && result.value).map(result => result.value);
    const failed = results.some(result => result.status === "rejected");
    list.replaceChildren(...groups);
    if (groups.length && !failed) status.hidden = true;
    else {
      status.textContent = failed ? "Some publication data could not be loaded. See the " : "No publications are listed in the selected collections yet. See the ";
      const cv = document.createElement("a");
      cv.href = "cv.pdf";
      cv.textContent = "curriculum vitae";
      status.append(cv, ".");
    }
    const link = document.createElement("a");
    link.href = "https://www.zotero.org/groups/" + config.groupId;
    link.textContent = "Zotero publication library";
    source.append("Source: ", link);
    source.hidden = false;
  }
  loadPublications();
})();
