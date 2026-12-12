(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector(".theme-button");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  function showTheme() {
    const isDark = root.dataset.theme ? root.dataset.theme === "dark" : dark.matches;
    themeButton.setAttribute("aria-pressed", String(isDark));
    themeButton.setAttribute("aria-label", "Dark mode");
    themeButton.title = isDark ? "Switch to light mode" : "Switch to dark mode";
  }
  if (themeButton) {
    themeButton.hidden = false;
    showTheme();
    dark.addEventListener("change", showTheme);
    themeButton.addEventListener("click", () => {
      root.dataset.theme = themeButton.getAttribute("aria-pressed") === "true" ? "light" : "dark";
      try {
        localStorage.setItem("theme", root.dataset.theme);
      } catch {}
      showTheme();
    });
  }

  const narrow = matchMedia("(max-width: 760px)");
  const menu = document.querySelector(".menu-button");
  const nav = document.getElementById("navigation");
  function setMenu(open) {
    menu.hidden = !narrow.matches;
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? "Close" : "Menu";
    nav.hidden = narrow.matches && !open;
  }
  setMenu(false);
  narrow.addEventListener("change", () => setMenu(false));
  menu.addEventListener("click", () => setMenu(nav.hidden));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && narrow.matches && !nav.hidden) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (narrow.matches && !nav.hidden && !event.target.closest(".masthead")) setMenu(false);
  });
  const topLink = document.querySelector(".to-top");
  function updateTopLink() {
    topLink.hidden = scrollY < innerHeight || scrollY + innerHeight >= root.scrollHeight - 100;
  }
  addEventListener("scroll", updateTopLink, { passive: true });
  updateTopLink();

  const papers = document.querySelector(".publications");
  if (!papers) return;

  // Keep each paper's abstract and BibTeX mutually exclusive.
  for (const button of papers.querySelectorAll("button[aria-controls]")) {
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") !== "true";
      for (const control of button.parentElement.querySelectorAll("button[aria-controls]")) {
        const active = open && control === button;
        control.setAttribute("aria-expanded", String(active));
        document.getElementById(control.getAttribute("aria-controls")).classList.toggle("open", active);
      }
    });
  }
  for (const code of papers.querySelectorAll(".bibtex pre code")) {
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "copy-bib";
    copy.textContent = "Copy BibTeX";
    copy.setAttribute("aria-live", "polite");
    let timer;
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent.trim());
        copy.textContent = "Copied";
      } catch {
        const selection = getSelection();
        selection.selectAllChildren(code);
        copy.textContent = "Selected — copy manually";
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        copy.textContent = "Copy BibTeX";
      }, 2400);
    });
    code.closest("figure").before(copy);
  }

  const filters = document.querySelector(".filters");
  if (!filters) return;
  const query = filters.querySelector("input");
  const { year, resource } = filters.elements;
  const count = filters.querySelector("output");
  const entries = [...papers.querySelectorAll("ol.bibliography > li")].map((item) => ({
    item,
    year: item.querySelector("[data-year]").dataset.year,
    text: [...item.querySelectorAll(".title, .author, .periodical, .abbr, div.abstract")]
      .map((el) => el.textContent)
      .join(" ")
      .replace(/\s+/g, " ")
      .toLowerCase(),
  }));
  for (const value of new Set(entries.map((entry) => entry.year))) year.add(new Option(value, value));
  function highlight(terms) {
    if (!window.CSS?.highlights || !window.Highlight) return;
    CSS.highlights.delete("search");
    if (!terms.length) return;
    const matches = new Highlight();
    for (const { item } of entries) {
      if (item.hidden) continue;
      for (const element of item.querySelectorAll(".title, .author, .periodical, div.abstract")) {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const node = walker.currentNode;
          const text = node.data.toLowerCase();
          for (const term of terms) {
            let start = text.indexOf(term);
            while (start >= 0 && start + term.length <= node.length) {
              const range = new Range();
              range.setStart(node, start);
              range.setEnd(node, start + term.length);
              matches.add(range);
              start = text.indexOf(term, start + term.length);
            }
          }
        }
      }
    }
    CSS.highlights.set("search", matches);
  }
  function filter() {
    const terms = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let found = 0;
    for (const entry of entries) {
      const visible =
        (!year.value || entry.year === year.value) &&
        (!resource.value || entry.item.querySelector('[data-resource="' + resource.value + '"]')) &&
        terms.every((term) => entry.text.includes(term));
      entry.item.hidden = !visible;
      if (visible) found++;
    }
    for (const group of papers.querySelectorAll("ol.bibliography")) {
      group.hidden = !group.querySelector("li:not([hidden])");
      if (group.previousElementSibling?.matches("h2.bibliography")) group.previousElementSibling.hidden = group.hidden;
    }
    highlight(terms);
    count.textContent = found ? found + (found === 1 ? " paper" : " papers") : "No matches. Try a different search or reset the filters.";
    updateTopLink();
  }
  // Existing hash searches and direct links to a BibTeX key both remain valid.
  function loadQuery() {
    const url = new URL(location.href);
    let hash = url.hash.slice(1);
    try {
      hash = decodeURIComponent(hash);
    } catch {}
    query.value = url.searchParams.get("q") || (document.getElementById(hash) ? "" : hash);
    for (const select of [year, resource]) {
      select.value = url.searchParams.get(select.name) || "";
      if (select.selectedIndex < 0) select.selectedIndex = 0;
    }
    filter();
  }
  function saveQuery() {
    const url = new URL(location.href);
    url.hash = "";
    for (const [key, value] of [
      ["q", query.value],
      ["year", year.value],
      ["resource", resource.value],
    ]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    try {
      history.replaceState(null, "", url);
    } catch {}
    filter();
  }
  filters.addEventListener("submit", (event) => {
    event.preventDefault();
    saveQuery();
  });
  filters.addEventListener("input", saveQuery);
  filters.addEventListener("reset", () => {
    requestAnimationFrame(() => {
      saveQuery();
      query.focus();
    });
  });
  addEventListener("hashchange", loadQuery);
  filters.hidden = false;
  loadQuery();
})();

(() => {
  // Keep wheel, touch and keyboard scrolling native.
  const list = document.querySelector(".about-page .news [role=region]");
  if (!list) return;
  // Fit whole rows under the original CSS height cap. The entire history stays in the table.
  const table = list.querySelector("table");
  function fit() {
    const cap = parseFloat(getComputedStyle(list).maxHeight);
    const base = table.getBoundingClientRect().top;
    let height = 0;
    for (const entry of table.rows) {
      const edge = entry.getBoundingClientRect().bottom - base;
      if (edge > cap) break;
      height = edge;
    }
    list.style.setProperty("--complete-news", height ? Math.ceil(height) + "px" : "auto");
  }
  if (table && "ResizeObserver" in window) {
    new ResizeObserver(fit).observe(table);
    fit();
  }
})();
