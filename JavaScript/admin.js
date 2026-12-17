(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const themeStorageKey = "baguio-guide-theme";
  const storedTheme = window.localStorage.getItem(themeStorageKey);
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  let themeGlowTimer = 0;

  if (storedTheme === "light" || storedTheme === "dark") {
    document.documentElement.dataset.theme = storedTheme;
  }

  function currentTheme() {
    return (
      document.documentElement.dataset.theme ||
      (systemTheme.matches ? "dark" : "light")
    );
  }

  function syncThemeToggle() {
    const toggle = $("theme-toggle");
    if (toggle) {
      toggle.setAttribute("aria-checked", String(currentTheme() === "dark"));
    }
  }

  const themeToggle = $("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = nextTheme;
      window.localStorage.setItem(themeStorageKey, nextTheme);
      syncThemeToggle();
      const navbar = document.querySelector("#app aside");
      if (navbar) {
        window.clearTimeout(themeGlowTimer);
        navbar.classList.remove("theme-glow");
        void navbar.offsetWidth;
        navbar.classList.add("theme-glow");
        themeGlowTimer = window.setTimeout(
          () => navbar.classList.remove("theme-glow"),
          900,
        );
      }
    });
    syncThemeToggle();
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[character],
    );
  }

  function badge(text, className) {
    return `<span class="b ${className}">${esc(text)}</span>`;
  }

  const categories = ["Nature", "Culture", "Views", "Food & Markets", "Transport"];
  const entities = {
    places: {
      title: "Place",
      filter: "type",
      fields: [
        { key: "name", label: "Name", required: true, full: true },
        {
          key: "type",
          label: "Type",
          type: "select",
          options: ["Attraction", "Jeepney terminal", "Bus terminal"],
        },
        { key: "cat", label: "Category", type: "select", options: categories },
        { key: "desc", label: "Description", type: "textarea", full: true },
        { key: "hours", label: "Opening hours" },
        { key: "fee", label: "Entrance fee / fare" },
        { key: "routes", label: "Routes / destinations", type: "textarea", full: true },
        { key: "x", label: "Map X (0–700)", type: "number" },
        { key: "y", label: "Map Y (0–350)", type: "number" },
        { key: "q", label: "Google Maps search text", full: true },
        { key: "tip", label: "Visitor tip" },
        {
          key: "status",
          label: "Status",
          type: "select",
          options: ["Published", "Draft"],
        },
      ],
      columns: [
        ["Name", (item) => `<b>${esc(item.name)}</b>`],
        ["Type", (item) => esc(item.type)],
        ["Category", (item) => esc(item.cat)],
        [
          "Status",
          (item) =>
            badge(
              item.status,
              item.status === "Published" ? "ok" : "mu",
            ),
        ],
      ],
    },
    visited: {
      title: "Visited place",
      filter: "category",
      fields: [
        { key: "name", label: "Place name", required: true, full: true },
        { key: "date", label: "Visit date", type: "date", required: true },
        {
          key: "category",
          label: "Category",
          type: "select",
          options: ["Nature", "Culture", "Views", "Food & Markets", "Transport"],
        },
        { key: "rating", label: "Rating (1–5)", type: "number" },
        { key: "notes", label: "Visit notes", type: "textarea", full: true },
        {
          key: "status",
          label: "Status",
          type: "select",
          options: ["Published", "Draft"],
        },
      ],
      columns: [
        ["Place", (item) => `<b>${esc(item.name)}</b>`],
        ["Visit date", (item) => esc(item.date)],
        ["Category", (item) => esc(item.category)],
        ["Rating", (item) => `${"★".repeat(Math.max(0, Math.min(5, Number(item.rating) || 0)))}`],
        [
          "Status",
          (item) => badge(item.status || "Published", item.status === "Draft" ? "mu" : "ok"),
        ],
      ],
    },
    news: {
      title: "News update",
      filter: "category",
      fields: [
        { key: "title", label: "Headline", required: true, full: true },
        { key: "date", label: "Date", type: "date", required: true },
        {
          key: "category",
          label: "Category",
          type: "select",
          options: ["City update", "Traffic", "Weather", "Events", "Advisory"],
        },
        { key: "summary", label: "Summary", type: "textarea", required: true, full: true },
        { key: "url", label: "Source URL", required: true, full: true },
        { key: "publishOn", label: "Publish on", type: "date" },
        { key: "expiresOn", label: "Expire on", type: "date" },
        {
          key: "status",
          label: "Status",
          type: "select",
          options: ["Published", "Draft"],
        },
      ],
      columns: [
        ["Headline", (item) => `<b>${esc(item.title)}</b>`],
        ["Date", (item) => esc(item.date)],
        ["Category", (item) => esc(item.category)],
        [
          "Status",
          (item) =>
            badge(
              item.status || "Published",
              item.status === "Draft" ? "mu" : "ok",
            ),
        ],
      ],
    },
    parking: {
      title: "Parking location",
      filter: "type",
      fields: [
        { key: "name", label: "Parking name", required: true, full: true },
        {
          key: "type",
          label: "Parking type",
          type: "select",
          options: ["Public", "Street", "Event", "Mall or commercial", "Mall", "Private", "Hotel", "Terminal"],
        },
        { key: "location", label: "Location or address", required: true, full: true },
        { key: "capacity", label: "Slots", type: "number" },
        { key: "fee", label: "Parking fee", full: true },
        { key: "hours", label: "Operating hours", full: true },
        { key: "lat", label: "Latitude", type: "number" },
        { key: "lng", label: "Longitude", type: "number" },
        { key: "verifiedAt", label: "Last verified", type: "date" },
        { key: "notes", label: "Notes", type: "textarea", full: true },
        {
          key: "status",
          label: "Status",
          type: "select",
          options: ["Published", "Draft"],
        },
      ],
      columns: [
        ["Name", (item) => `<b>${esc(item.name)}</b>`],
        ["Type", (item) => esc(item.type)],
        ["Location", (item) => esc(item.location)],
        ["Capacity", (item) => esc(item.capacity || "—")],
        [
          "Status",
          (item) =>
            badge(
              item.status || "Published",
              item.status === "Draft" ? "mu" : "ok",
            ),
        ],
      ],
    },
  };

  let database = null;
  let data = { places: [], visited: [], news: [], parking: [] };
  let settings = { siteName: "The Baguio Guide", email: "" };
  let freshlyLoaded = { places: false, visited: false, news: false, parking: false };
  let tab = "dash";
  let fill = null;
  let query = "";
  let globalSearchQuery = "";
  let filter = "All";
  let statusFilter = "All";
  let placeStatusFilter = "All statuses";
  let placeCategoryFilter = "All categories";
  let placeSortKey = "name";
  let placeSortDirection = 1;
  let placePage = 0;
  let currentForm = null;
  let toastTimer = 0;
  let dashboardCalendarMonth = new Date();
  let selectedDashboardDate = "";
  let latestVisitsExpanded = true;
  let mapSearchQuery = "";
  let mapCategoryFilter = "All";
  let mapZoomLevel = 1;
  let selectedMapDetail = "";
  let mapSatelliteMode = false;
  let mapLabelsVisible = true;
  let mapGlobeView = false;
  let mapLayersPanelOpen = false;
  let selectedMapItemKey = "";

  function createLocalDatabase() {
    const storageKey = "the-baguio-guide-admin";
    const listeners = new Set();

    function readStore() {
      try {
        const stored = JSON.parse(localStorage.getItem(storageKey));
        return {
          places: Array.isArray(stored?.places) ? stored.places : [],
          visited: Array.isArray(stored?.visited) ? stored.visited : [],
          news: Array.isArray(stored?.news) ? stored.news : [],
          parking: Array.isArray(stored?.parking) ? stored.parking : [],
          settings: stored?.settings || {},
        };
      } catch (_error) {
        return { places: [], visited: [], news: [], parking: [], settings: {} };
      }
    }

    function writeStore(store) {
      localStorage.setItem(storageKey, JSON.stringify(store));
      listeners.forEach((listener) => listener());
    }

    function snapshot(collection, documents) {
      return {
        docs: documents.map((documentData) => ({
          id: documentData.id,
          data: () => {
            const { id: _id, ...values } = documentData;
            return values;
          },
        })),
        metadata: { fromCache: false },
      };
    }

    function subscribe(callback) {
      const listener = () => callback();
      listeners.add(listener);
      return () => listeners.delete(listener);
    }

    return {
      collection(name) {
        return {
          onSnapshot(callback) {
            const notify = () =>
              callback(snapshot(name, readStore()[name]));
            const unsubscribe = subscribe(notify);
            notify();
            return unsubscribe;
          },
          doc(id) {
            return {
              set(values) {
                const store = readStore();
                const documents = store[name];
                const index = documents.findIndex((item) => item.id === id);
                const documentData = { id, ...values };
                if (index >= 0) documents[index] = documentData;
                else documents.push(documentData);
                writeStore(store);
                return Promise.resolve();
              },
              delete() {
                const store = readStore();
                store[name] = store[name].filter((item) => item.id !== id);
                writeStore(store);
                return Promise.resolve();
              },
            };
          },
        };
      },
      doc(path) {
        const [, key] = path.split("/");
        return {
          onSnapshot(callback) {
            const notify = () => {
              const values = readStore().settings[key];
              callback({
                exists: values !== undefined,
                data: () => values,
              });
            };
            const unsubscribe = subscribe(notify);
            notify();
            return unsubscribe;
          },
          set(values) {
            const store = readStore();
            store.settings[key] = values;
            writeStore(store);
            return Promise.resolve();
          },
        };
      },
    };
  }

  function toast(message) {
    const element = $("toast");
    element.textContent = message;
    element.className = "on";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      element.className = "";
    }, 2500);
  }

  function findItem(collection, id) {
    return data[collection].find((item) => item.id === id);
  }

  function showError(error) {
    toast(
      `Could not save: ${
        error && error.message ? error.message : "permission denied"
      }`,
    );
  }

  const tabs = [
    ["dash", "Dashboard"],
    ["places", "Places & terminals"],
    ["visited", "Visited places"],
    ["news", "News updates"],
    ["parking", "Parking"],
    ["settings", "Settings"],
  ];

  function renderNav() {
    const nav = $("nav");
    nav.replaceChildren();

    tabs.forEach(([key, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.setAttribute("aria-current", String(key === tab));
      button.addEventListener("click", () => {
        mapLayersPanelOpen = false;
        tab = key;
        query = "";
        globalSearchQuery = "";
        filter = "All";
        statusFilter = "All";
        $("global-search").value = "";
        renderNav();
        renderView();
      });
      nav.appendChild(button);
    });

    const publicSiteLink = document.createElement("a");
    publicSiteLink.className = "public-site-link";
    publicSiteLink.href = "index.html";
    const backIcon = document.createElement("span");
    backIcon.setAttribute("aria-hidden", "true");
    backIcon.textContent = "←";
    publicSiteLink.append(backIcon, document.createTextNode("Back to public site"));
    nav.appendChild(publicSiteLink);
  }

  function renderView() {
    const view = $("view");
    fill = null;

    if (entities[tab]) {
      renderListView(view, tab);
    } else if (tab === "dash") {
      view.innerHTML =
        '<h1>Dashboard</h1><div id="dashboard-content"></div>';
      fill = renderDashboard;
      renderDashboard();
    } else if (tab === "search") {
      renderGlobalSearchView(view);
      fill = () => renderGlobalSearchView(view);
    } else {
      renderSettingsView(view);
    }
  }

  function renderGlobalSearchView(view) {
    const term = globalSearchQuery.trim().toLowerCase();
    const sources = [
      {
        key: "places",
        label: "Places & terminals",
        records: data.places,
        title: (item) => item.name,
        detail: (item) => [item.type, item.cat || item.category, item.status || "Published"],
      },
      {
        key: "visited",
        label: "Visited places",
        records: data.visited,
        title: (item) => item.name,
        detail: (item) => [item.date, item.category, item.status || "Published"],
      },
      {
        key: "news",
        label: "News updates",
        records: data.news,
        title: (item) => item.title,
        detail: (item) => [item.category, item.date, item.status || "Published"],
      },
      {
        key: "parking",
        label: "Parking",
        records: data.parking,
        title: (item) => item.name,
        detail: (item) => [item.type, item.location, item.status || "Published"],
      },
      {
        key: "settings",
        label: "Site settings",
        records: [settings],
        title: () => settings.siteName || "Site profile",
        detail: () => [settings.email],
      },
    ];
    const groups = sources.map((source) => ({
      ...source,
      matches: source.records.filter(
        (item) => term && JSON.stringify(item).toLowerCase().includes(term),
      ),
    }));
    const total = groups.reduce((count, group) => count + group.matches.length, 0);

    view.innerHTML =
      `<div class="places-page-head"><div><span class="places-eyebrow">Admin search</span><h1>Results for “${esc(globalSearchQuery)}”</h1></div><span class="places-total">${total} ${total === 1 ? "match" : "matches"}</span></div>` +
      (total
        ? `<div class="global-search-results">${groups
            .filter((group) => group.matches.length)
            .map(
              (group) => `
                <section class="global-search-group">
                  <div class="global-search-group-head"><h2>${esc(group.label)}</h2><span>${group.matches.length}</span></div>
                  <div class="global-search-result-list">
                    ${group.matches
                      .map((item) => {
                        const title = group.title(item) || "Untitled";
                        const detail = group.detail(item).filter(Boolean).join(" · ");
                        return `<button type="button" class="global-search-result" data-search-collection="${group.key}" data-search-id="${esc(item.id || "")}">
                          <b>${esc(title)}</b>
                          <span>${esc(detail)}</span>
                        </button>`;
                      })
                      .join("")}
                  </div>
                </section>`,
            )
            .join("")}</div>`
        : '<div class="global-search-empty">No matches found across places, visits, news, parking, or site settings.</div>');

    view.onclick = (event) => {
      const result = event.target.closest("[data-search-collection]");
      if (!result) return;

      const collection = result.dataset.searchCollection;
      if (collection === "settings") {
        tab = "settings";
        renderNav();
        renderView();
        return;
      }
      if (!["places", "visited", "news", "parking"].includes(collection)) return;

      const item = data[collection].find(
        (record) => record.id === result.dataset.searchId,
      );
      if (item) openForm(collection, item);
    };
  }

  function renderListView(view, key) {
    if (key === "places") {
      renderPlacesListView(view);
      return;
    }

    const entity = entities[key];
    const filterField = entity.fields.find(
      (field) => field.key === entity.filter,
    );
    const categoryLabel = key === "parking" ? "All types" : "All categories";
    const columns = getListColumns(key);
    const sortFields = columns.map((column) => column.key);
    let sortKey = key === "news" || key === "visited" ? "date" : "name";
    let sortDirection = key === "news" || key === "visited" ? -1 : 1;
    let page = 0;
    const pageSize = 10;

    view.innerHTML =
      `<div class="places-page-head"><div><span class="places-eyebrow">Content library</span><h1>${esc(tabs.find((item) => item[0] === key)[1])}</h1></div><span class="places-total" id="list-total"></span></div>` +
      `<section class="places-admin-panel list-admin-panel">
        <div class="places-toolbar">
          <label class="places-search"><span aria-hidden="true">⌕</span><input id="q" type="search" placeholder="Search ${esc(key)}" aria-label="Search ${esc(key)}"></label>
          <select id="status-filter" aria-label="Filter by status">
            <option value="All">All statuses</option><option value="Published">Published</option><option value="Draft">Draft</option>
          </select>
          <select id="fl" aria-label="Filter by ${key === "parking" ? "type" : "category"}">
            <option value="All">${esc(categoryLabel)}</option>${filterField.options.map((option) => `<option value="${esc(option)}">${esc(option)}</option>`).join("")}
          </select>
          <button class="btn places-add" id="add" type="button">+ Add ${esc(entity.title.toLowerCase())}</button>
        </div>
        <div class="places-table-wrap"><table class="places-table admin-data-table admin-data-${key}">
          <thead><tr>${columns.map((column, index) => `<th><button type="button" class="sort-button" data-sort-index="${index}">${esc(column.label)} <span></span></button></th>`).join("")}<th><span class="sr-only">Actions</span></th></tr></thead>
          <tbody id="tb"></tbody>
        </table></div>
        <footer class="places-table-footer">
          <span id="list-summary" aria-live="polite"></span>
          <div class="places-pagination"><button type="button" id="list-prev" aria-label="Previous page">‹</button><span id="list-page"></span><button type="button" id="list-next" aria-label="Next page">›</button></div>
        </footer>
      </section>`;

    $("fl").value = filter;
    $("status-filter").value = statusFilter;
    $("q").value = query;
    $("q").addEventListener("input", () => {
      query = $("q").value.trim().toLowerCase();
      page = 0;
      renderRows();
    });
    $("fl").addEventListener("change", () => {
      filter = $("fl").value;
      page = 0;
      renderRows();
    });
    $("status-filter").addEventListener("change", () => {
      statusFilter = $("status-filter").value;
      page = 0;
      renderRows();
    });
    $("add").addEventListener("click", () => openForm(key, null));
    $("tb").addEventListener("click", (event) => handleTableAction(event, key));
    view.addEventListener("click", (event) => {
      const sortButton = event.target.closest("[data-sort-index]");
      if (sortButton) {
        const nextKey = sortFields[Number(sortButton.dataset.sortIndex)];
        if (sortKey === nextKey) sortDirection *= -1;
        else {
          sortKey = nextKey;
          sortDirection = 1;
        }
        renderRows();
      } else if (event.target.closest("#list-prev") && page > 0) {
        page -= 1;
        renderRows();
      } else if (event.target.closest("#list-next")) {
        const totalPages = Math.max(1, Math.ceil(getFilteredItems().length / pageSize));
        if (page < totalPages - 1) {
          page += 1;
          renderRows();
        }
      }
    });

    fill = renderRows;
    renderRows();

    function getFilteredItems() {
      return data[key].filter((item) => {
        const itemStatus = item.status || "Published";
        const category = item[entity.filter];
        return (
          (statusFilter === "All" || itemStatus === statusFilter) &&
          (filter === "All" || category === filter) &&
          (!query || JSON.stringify(item).toLowerCase().includes(query))
        );
      });
    }

    function getAttention(item) {
      if (key === "visited") {
        const linked = data.places.some(
          (place) => String(place.name).toLowerCase() === String(item.name || "").toLowerCase(),
        );
        return linked ? "" : "Not linked to a place";
      }
      if (key === "news") {
        return String(item.title || "").trim().length < 8 ? "Headline too short" : "";
      }
      if (key === "parking") {
        if (String(item.name || "").trim().length < 3) return "Name too short";
        if (String(item.location || "").trim().length < 8) return "Add a full location";
      }
      return "";
    }

    function renderCell(item, column) {
      const status = item.status || "Published";
      if (column.key === "status") {
        return `<span class="place-status ${status === "Draft" ? "is-draft" : "is-published"}">${status === "Draft" ? "✎ Draft" : "✓ Published"}</span>`;
      }
      if (key === "visited" && column.key === "rating") {
        const rating = Math.max(0, Math.min(5, Number(item.rating) || 0));
        return `<span class="visit-rating" aria-label="${rating} out of 5 stars">${"★".repeat(rating)}${"☆".repeat(5 - rating)} <small>${rating.toFixed(1)}</small></span>`;
      }
      if (key === "visited" && column.key === "name") {
        return `<div class="place-name-cell"><b>${esc(item.name)}</b><small class="row-subtext">${getAttention(item) ? `⚠ ${esc(getAttention(item))}` : "↗ Linked place"}</small></div>`;
      }
      if (key === "news" && column.key === "title") {
        const attention = getAttention(item);
        return `<div class="place-name-cell"><b>${esc(item.title)}</b>${attention ? `<small class="place-attention">⚠ ${esc(attention)}</small>` : ""}</div>`;
      }
      if (key === "news" && column.key === "expiresOn") {
        return item.expiresOn ? esc(item.expiresOn) : '<span class="row-subtext">No end date</span>';
      }
      if (key === "parking" && column.key === "name") {
        const attention = getAttention(item);
        return `<div class="place-name-cell"><b>${esc(item.name)}</b><small class="row-subtext">${attention ? `⚠ ${esc(attention)}` : `⌖ ${esc(item.location || "Location not set")}`}</small></div>`;
      }
      if (key === "parking" && column.key === "feeHours") {
        return `<div class="place-type-cell"><span>${esc(item.fee || "Add rate")}</span><small>${esc(item.hours || "Add hours")}</small></div>`;
      }
      if (key === "parking" && column.key === "verifiedAt") {
        return item.verifiedAt ? esc(item.verifiedAt) : '<span class="row-subtext">Not verified</span>';
      }
      const value = item[column.key];
      return value == null || value === "" ? '<span class="row-subtext">—</span>' : esc(value);
    }

    function renderRows() {
      const filtered = getFilteredItems();
      const sorted = filtered.sort((a, b) => {
        const aValue = sortKey === "status" ? a.status || "Published" : a[sortKey];
        const bValue = sortKey === "status" ? b.status || "Published" : b[sortKey];
        return String(aValue || "").localeCompare(String(bValue || ""), undefined, {
          numeric: sortKey === "rating" || sortKey === "capacity",
        }) * sortDirection;
      });
      const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
      page = Math.min(page, totalPages - 1);
      const pageItems = sorted.slice(page * pageSize, (page + 1) * pageSize);
      const attentionCount = filtered.filter((item) => getAttention(item)).length;
      $("list-total").textContent = String(data[key].length);
      $("tb").innerHTML = pageItems.length
        ? pageItems.map((item) => {
            const attention = getAttention(item);
            return `<tr${attention ? ' class="needs-attention"' : ""}>${columns.map((column) => `<td data-label="${esc(column.label)}">${renderCell(item, column)}</td>`).join("")}
              <td class="place-actions" data-label="Actions">
                <button class="place-action edit-action" data-action="edit" data-id="${esc(item.id)}" type="button" aria-label="Edit ${esc(item.name || item.title)}" title="Edit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg></button>
                <button class="place-action delete-action" data-action="delete" data-id="${esc(item.id)}" type="button" aria-label="Delete ${esc(item.name || item.title)}" title="Delete"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg></button>
              </td>
            </tr>`;
          }).join("")
        : `<tr><td class="places-empty" colspan="${columns.length + 1}">${freshlyLoaded[key] ? `No ${key} match these filters. Add your first ${entity.title.toLowerCase()} or adjust the filters.` : `Loading ${key}…`}</td></tr>`;
      const first = sorted.length ? page * pageSize + 1 : 0;
      const last = Math.min((page + 1) * pageSize, sorted.length);
      $("list-summary").textContent = `${first}–${last} of ${sorted.length} shown${attentionCount ? `, ${attentionCount} need attention` : ""}`;
      $("list-page").textContent = `Page ${page + 1} of ${totalPages}`;
      $("list-prev").disabled = page === 0;
      $("list-next").disabled = page >= totalPages - 1;
      document.querySelectorAll(".admin-data-table .sort-button").forEach((button) => {
        const active = sortFields[Number(button.dataset.sortIndex)] === sortKey;
        button.querySelector("span").textContent = active
          ? (sortDirection === 1 ? "↑" : "↓")
          : "↕";
        button.setAttribute("aria-sort", active ? (sortDirection === 1 ? "ascending" : "descending") : "none");
      });
    }
  }

  function getListColumns(key) {
    if (key === "visited") {
      return [
        { label: "Place", key: "name" },
        { label: "Date", key: "date" },
        { label: "Category", key: "category" },
        { label: "Rating", key: "rating" },
        { label: "Status", key: "status" },
      ];
    }
    if (key === "news") {
      return [
        { label: "Headline", key: "title" },
        { label: "Date", key: "date" },
        { label: "Category", key: "category" },
        { label: "Visible until", key: "expiresOn" },
        { label: "Status", key: "status" },
      ];
    }
    return [
      { label: "Parking", key: "name" },
      { label: "Type", key: "type" },
      { label: "Rate, hours", key: "feeHours" },
      { label: "Slots", key: "capacity" },
      { label: "Verified", key: "verifiedAt" },
      { label: "Status", key: "status" },
    ];
  }

  async function handleTableAction(event, key) {
    const button = event.target.closest("button");
    if (!button) return;

    const id = button.dataset.id;
    if (button.dataset.action === "edit") {
      openForm(key, findItem(key, id));
      return;
    }

    if (button.dataset.action !== "delete") return;

    const item = findItem(key, id);
    const label = item && (item.name || item.title);
    if (
      !(await askForConfirmation(
        "Delete this item?",
        `Delete "${label || "this item"}" permanently? This cannot be undone.`,
        "Delete permanently",
      ))
    ) {
      return;
    }

    button.disabled = true;
    database
      .collection(key)
      .doc(id)
      .delete()
      .then(() => toast("Deleted"))
      .catch(showError)
      .finally(() => {
        button.disabled = false;
      });
  }

  function renderPlacesListView(view) {
    const title = tabs.find((item) => item[0] === "places")[1];
    view.innerHTML =
      `<div class="places-page-head"><div><span class="places-eyebrow">Content library</span><h1>${esc(title)}</h1></div><span class="places-total" id="places-total"></span></div>` +
      `<section class="places-admin-panel">
        <div class="places-toolbar">
          <label class="places-search"><span aria-hidden="true">⌕</span><input id="places-search" type="search" placeholder="Search places" aria-label="Search places"></label>
          <select id="places-status" aria-label="Filter by status">
            <option>All statuses</option><option>Published</option><option>Draft</option>
          </select>
          <select id="places-category" aria-label="Filter by category">
            <option>All categories</option>${categories.map((category) => `<option>${esc(category)}</option>`).join("")}
          </select>
          <button class="btn places-add" id="add" type="button">+ Add place</button>
        </div>
        <div class="places-table-wrap"><table class="places-table">
          <thead><tr>
            <th><button type="button" class="sort-button" data-sort="name">Place <span></span></button></th>
            <th><button type="button" class="sort-button" data-sort="type">Type <span></span></button></th>
            <th><button type="button" class="sort-button" data-sort="hours">Hours or fare <span></span></button></th>
            <th><button type="button" class="sort-button" data-sort="status">Status <span></span></button></th>
            <th><span class="sr-only">Actions</span></th>
          </tr></thead>
          <tbody id="places-tbody"></tbody>
        </table></div>
        <footer class="places-table-footer">
          <span id="places-summary" aria-live="polite"></span>
          <div class="places-pagination">
            <button type="button" id="places-prev" aria-label="Previous page">‹</button>
            <span id="places-page"></span>
            <button type="button" id="places-next" aria-label="Next page">›</button>
          </div>
        </footer>
      </section>`;

    $("places-search").value = query;
    $("places-status").value = placeStatusFilter;
    $("places-category").value = placeCategoryFilter;
    $("places-search").addEventListener("input", () => {
      query = $("places-search").value.trim().toLowerCase();
      placePage = 0;
      renderRows();
    });
    $("places-status").addEventListener("change", () => {
      placeStatusFilter = $("places-status").value;
      placePage = 0;
      renderRows();
    });
    $("places-category").addEventListener("change", () => {
      placeCategoryFilter = $("places-category").value;
      placePage = 0;
      renderRows();
    });
    $("add").addEventListener("click", () => openForm("places", null));
    $("places-tbody").addEventListener("click", (event) =>
      handleTableAction(event, "places"),
    );
    view.addEventListener("click", (event) => {
      const sortButton = event.target.closest("[data-sort]");
      if (sortButton) {
        const key = sortButton.dataset.sort;
        if (placeSortKey === key) placeSortDirection *= -1;
        else {
          placeSortKey = key;
          placeSortDirection = 1;
        }
        renderRows();
        return;
      }

      if (event.target.closest("#places-prev") && placePage > 0) {
        placePage -= 1;
        renderRows();
      } else if (event.target.closest("#places-next")) {
        const totalPages = Math.max(1, Math.ceil(getFilteredPlaces().length / 10));
        if (placePage < totalPages - 1) {
          placePage += 1;
          renderRows();
        }
      }
    });

    fill = renderRows;
    renderRows();

    function getFilteredPlaces() {
      return data.places.filter((item) => {
        const status = item.status || "Published";
        const category = item.cat || item.category || "";
        return (
          (placeStatusFilter === "All statuses" || status === placeStatusFilter) &&
          (placeCategoryFilter === "All categories" || category === placeCategoryFilter) &&
          (!query || JSON.stringify(item).toLowerCase().includes(query))
        );
      });
    }

    function renderRows() {
      const items = getFilteredPlaces();
      const sorted = items.sort((a, b) => {
        const value = (item) => {
          if (placeSortKey === "type") return item.type || "";
          if (placeSortKey === "hours") return item.hours || item.fee || item.fare || item.tip || "";
          if (placeSortKey === "status") return item.status || "Published";
          return item.name || "";
        };
        return String(value(a)).localeCompare(String(value(b))) * placeSortDirection;
      });
      const pageSize = 10;
      const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
      placePage = Math.min(placePage, totalPages - 1);
      const pageItems = sorted.slice(placePage * pageSize, (placePage + 1) * pageSize);
      const needsAttention = (item) => {
        const terminal = /terminal/i.test(item.type || "");
        const hasHoursOrFare = Boolean(
          item.hours || item.fee || item.fare || item.entryFee ||
          /\bfree\b/i.test(item.tip || ""),
        );
        const hasRoutes = Boolean(item.routes || item.destinations || item.desc);
        return !hasHoursOrFare || (terminal && !hasRoutes);
      };
      const attentionCount = items.filter(needsAttention).length;

      $("places-total").textContent = `${data.places.length} ${data.places.length === 1 ? "place" : "places"}`;
      $("places-tbody").innerHTML = pageItems.length
        ? pageItems.map((item) => {
            const terminal = /terminal/i.test(item.type || "");
            const category = item.cat || item.category || "Uncategorized";
            const details = [];
            if (!item.hours && !item.fee && !item.fare && !item.entryFee && !/\bfree\b/i.test(item.tip || "")) {
              details.push(terminal ? "Add fare" : "Add hours or fee");
            }
            if (terminal && !item.routes && !item.destinations && !item.desc) {
              details.push("Add routes");
            }
            const hoursOrFare = item.hours || item.fee || item.fare || item.entryFee ||
              (/\bfree\b/i.test(item.tip || "") ? item.tip : "");
            const published = (item.status || "Published") === "Published";
            const rowClass = details.length ? ' class="needs-attention"' : "";
            return `<tr${rowClass}>
              <td data-label="Place"><div class="place-name-cell"><b>${esc(item.name || "Untitled place")}</b>${details.length ? `<small class="place-attention">⚠ ${esc(details.join(" · "))}</small>` : ""}</div></td>
              <td data-label="Type"><div class="place-type-cell"><span>${esc(item.type || "Type not set")}</span><small>${esc(category)}</small></div></td>
              <td data-label="Hours or fare">${hoursOrFare ? esc(hoursOrFare) : '<span class="place-missing">Add hours / fare</span>'}</td>
              <td data-label="Status"><span class="place-status ${published ? "is-published" : "is-draft"}">${published ? "✓ Published" : "✎ Draft"}</span></td>
              <td class="place-actions" data-label="Actions">
                <button class="place-action edit-action" data-action="edit" data-id="${esc(item.id)}" type="button" aria-label="Edit ${esc(item.name)}" title="Edit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg></button>
                <button class="place-action delete-action" data-action="delete" data-id="${esc(item.id)}" type="button" aria-label="Delete ${esc(item.name)}" title="Delete"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg></button>
              </td>
            </tr>`;
          }).join("")
        : `<tr><td class="places-empty" colspan="5">${freshlyLoaded.places ? "No places match these filters. Try changing your search or add a place." : "Loading places…"}</td></tr>`;

      const first = sorted.length ? placePage * pageSize + 1 : 0;
      const last = Math.min((placePage + 1) * pageSize, sorted.length);
      $("places-summary").textContent = `${first}–${last} of ${sorted.length} shown${attentionCount ? `, ${attentionCount} need attention` : ""}`;
      $("places-page").textContent = `Page ${placePage + 1} of ${totalPages}`;
      $("places-prev").disabled = placePage === 0;
      $("places-next").disabled = placePage >= totalPages - 1;
      document.querySelectorAll(".sort-button").forEach((button) => {
        const active = button.dataset.sort === placeSortKey;
        button.querySelector("span").textContent = active
          ? (placeSortDirection === 1 ? "↑" : "↓")
          : "↕";
        button.setAttribute("aria-sort", active
          ? (placeSortDirection === 1 ? "ascending" : "descending")
          : "none");
      });
    }
  }

  function openForm(key, item) {
    const entity = entities[key];
    currentForm = { key, item };
    $("ov").dataset.form = key;
    $("dt").textContent = `${item ? "Edit" : "Add"} ${entity.title.toLowerCase()}`;
    $("derr").textContent = "";

    $("df").innerHTML = entity.fields
      .map((field) => {
        let value = item ? item[field.key] : "";
        if (value == null) value = "";
        if (field.type === "number" && value === "") value = "";

        let input;
        if (field.type === "select") {
          input =
            `<select id="f_${field.key}">${field.options
              .map(
                (option) =>
                  `<option value="${esc(option)}"${
                    String(option) === String(value) ? " selected" : ""
                  }>${esc(option)}</option>`,
              )
              .join("")}</select>`;
        } else if (field.type === "textarea") {
          input = `<textarea id="f_${field.key}" rows="3">${esc(value)}</textarea>`;
        } else {
          input = `<input id="f_${field.key}" type="${
            field.type || "text"
          }" value="${esc(value)}">`;
        }

        return `<div class="form-field${field.full ? " full" : ""}"><label for="f_${
          field.key
        }">${field.label}${field.required ? " *" : ""}</label>${input}<small class="form-field-error" id="fe_${field.key}" hidden></small></div>`;
      })
      .join("");

    $("ov").hidden = false;
    const firstField = $("df").querySelector("input, select, textarea");
    if (firstField) firstField.focus();
  }

  function closeForm() {
    $("ov").hidden = true;
    currentForm = null;
  }

  let confirmationResolver = null;
  const confirmationDialog = $("confirm-dialog");
  confirmationDialog.addEventListener("close", () => {
    if (!confirmationResolver) return;
    const resolve = confirmationResolver;
    confirmationResolver = null;
    resolve(confirmationDialog.returnValue === "confirm");
  });

  function askForConfirmation(title, message, confirmLabel) {
    $("confirm-title").textContent = title;
    $("confirm-message").textContent = message;
    $("confirm-accept").textContent = confirmLabel;
    return new Promise((resolve) => {
      confirmationResolver = resolve;
      confirmationDialog.returnValue = "";
      confirmationDialog.showModal();
      $("confirm-cancel").focus();
    });
  }

  $("dcancel").addEventListener("click", closeForm);
  $("ov").addEventListener("click", (event) => {
    if (event.target === $("ov")) closeForm();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !$("ov").hidden) closeForm();
  });

  const globalSearch = $("global-search");
  if (globalSearch) {
    globalSearch.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      globalSearchQuery = globalSearch.value.trim();
      if (!globalSearchQuery) {
        toast("Enter a search term.");
        return;
      }
      tab = "search";
      renderNav();
      renderView();
    });
    globalSearch.addEventListener("input", () => {
      if (tab !== "search") return;
      globalSearchQuery = globalSearch.value.trim();
      renderView();
    });
  }

  $("dsave").addEventListener("click", () => {
    if (!currentForm) return;
    const entity = entities[currentForm.key];
    const values = {};
    let message = "";
    let firstInvalidField = null;
    document.querySelectorAll(".form-field-error").forEach((error) => {
      error.textContent = "";
      error.hidden = true;
    });

    entity.fields.forEach((field) => {
      let value = $(`f_${field.key}`).value.trim();
      let fieldMessage = "";
      if (field.type === "number") {
        value = value === "" ? 0 : Number(value);
      }
      if (field.required && value === "") {
        fieldMessage = `Please fill in ${field.label.toLowerCase()}.`;
      }
      if (field.key === "url" && value) {
        try {
          const url = new URL(value);
          if (url.protocol !== "https:") {
            fieldMessage = "Use an HTTPS source URL.";
          }
        } catch (_error) {
          fieldMessage = "Enter a valid news source URL.";
        }
      }
      if (currentForm.key === "parking" && field.key === "name" && value && value.length < 3) {
        fieldMessage = "Use at least 3 characters for the parking name.";
      }
      if (currentForm.key === "parking" && field.key === "location" && value && value.length < 8) {
        fieldMessage = "Enter a full street address or landmark.";
      }
      if (currentForm.key === "parking" && field.key === "capacity" && value < 0) {
        fieldMessage = "Slots cannot be negative.";
      }
      if (currentForm.key === "parking" && field.key === "lat" && value !== 0 && (value < -90 || value > 90)) {
        fieldMessage = "Latitude must be between −90 and 90.";
      }
      if (currentForm.key === "parking" && field.key === "lng" && value !== 0 && (value < -180 || value > 180)) {
        fieldMessage = "Longitude must be between −180 and 180.";
      }
      if (currentForm.key === "news" && field.key === "title" && value && value.length < 8) {
        fieldMessage = "Use at least 8 characters for the headline.";
      }
      if (fieldMessage) {
        const errorElement = $(`fe_${field.key}`);
        errorElement.textContent = fieldMessage;
        errorElement.hidden = false;
        $(`f_${field.key}`).setAttribute("aria-invalid", "true");
        firstInvalidField ||= $(`f_${field.key}`);
        message ||= fieldMessage;
      } else {
        $(`f_${field.key}`).removeAttribute("aria-invalid");
      }
      values[field.key] = value;
    });

    if (
      currentForm.key === "news" &&
      values.publishOn &&
      values.expiresOn &&
      values.expiresOn < values.publishOn
    ) {
      const errorElement = $("fe_expiresOn");
      errorElement.textContent = "The expiry date must be on or after the publish date.";
      errorElement.hidden = false;
      $("f_expiresOn").setAttribute("aria-invalid", "true");
      firstInvalidField ||= $("f_expiresOn");
      message ||= errorElement.textContent;
    }

    if (message) {
      $("derr").textContent = message;
      if (firstInvalidField) firstInvalidField.focus();
      return;
    }

    const id =
      currentForm.item?.id ||
      `${currentForm.key[0]}${Date.now().toString(36)}${Math.random()
        .toString(36)
        .slice(2, 5)}`;
    $("dsave").disabled = true;

    database
      .collection(currentForm.key)
      .doc(id)
      .set(values)
      .then(() => {
        closeForm();
        toast("Saved");
      })
      .catch((error) => {
        $("derr").textContent =
          (error && error.message) || "Could not save.";
      })
      .finally(() => {
        $("dsave").disabled = false;
      });
  });

  function renderDashboard() {
    const placeDrafts = data.places.filter((place) => place.status === "Draft");
    const newsDrafts = data.news.filter((item) => item.status === "Draft");
    const visitedDrafts = data.visited.filter((item) => item.status === "Draft");
    const parkingDrafts = data.parking.filter((item) => item.status === "Draft");
    const publishedNews = data.news.filter(
      (item) => (item.status || "Published") === "Published",
    );
    const publishedPlaces = data.places.filter((place) => place.status === "Published");
    const publishedVisited = data.visited.filter((item) => (item.status || "Published") === "Published");
    const publishedParking = data.parking.filter((item) => (item.status || "Published") === "Published");
    const totalDrafts = placeDrafts.length + newsDrafts.length + visitedDrafts.length + parkingDrafts.length;
    const totalPlaces = publishedPlaces.length + placeDrafts.length;
    const publishedPercent = totalPlaces
      ? Math.round((publishedPlaces.length / totalPlaces) * 100)
      : 0;
    const placeCategories = ["Nature", "Culture", "Views", "Food & Markets", "Transport"];
    const placeNames = new Set(
      publishedPlaces.map((place) => String(place.name || "").trim().toLowerCase()),
    );
    const standaloneVisitNames = new Set();
    const standaloneVisits = [...publishedVisited]
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
      .filter((visit) => {
        const name = String(visit.name || "").trim().toLowerCase();
        if (!name || placeNames.has(name) || standaloneVisitNames.has(name)) return false;
        standaloneVisitNames.add(name);
        return true;
      });
    const recentVisited = [...data.visited]
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
      .slice(0, 5);
    const visitRatings = data.visited
      .map((item) => Number(item.rating))
      .filter((rating) => Number.isFinite(rating) && rating > 0);
    const averageVisitRating = visitRatings.length
      ? (visitRatings.reduce((sum, rating) => sum + rating, 0) / visitRatings.length).toFixed(1)
      : "—";
    const empty = freshlyLoaded.places && data.places.length === 0;
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const monthlyVisits = data.visited.filter(
      (item) => item.date && String(item.date).slice(0, 7) === currentMonth,
    ).length;
    const monthStart = new Date(
      dashboardCalendarMonth.getFullYear(),
      dashboardCalendarMonth.getMonth(),
      1,
    );
    const monthName = monthStart.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const firstWeekday = (monthStart.getDay() + 6) % 7;
    const daysInMonth = new Date(
      monthStart.getFullYear(),
      monthStart.getMonth() + 1,
      0,
    ).getDate();
    const visitDates = new Set(
      data.visited
        .map((item) => item.date)
        .filter((date) => date && String(date).slice(0, 7) === `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, "0")}`),
    );
    const calendarCells = [];
    for (let index = 0; index < firstWeekday; index += 1) calendarCells.push("");
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const hasVisits = visitDates.has(dateKey);
      const isToday =
        monthStart.getFullYear() === now.getFullYear() &&
        monthStart.getMonth() === now.getMonth() &&
        day === now.getDate();
      const isSelected = selectedDashboardDate === dateKey;
      const dateLabel = new Date(
        monthStart.getFullYear(),
        monthStart.getMonth(),
        day,
      ).toLocaleDateString("en-US", { dateStyle: "full" });
      calendarCells.push(`<button type="button" class="calendar-day${hasVisits ? " has-visit" : ""}${isToday ? " is-today" : ""}${isSelected ? " is-selected" : ""}" data-calendar-date="${dateKey}" aria-label="${dateLabel}${hasVisits ? ", has visits" : ", no visits"}" aria-pressed="${isSelected}">${day}</button>`);
    }
    while (calendarCells.length % 7 !== 0) calendarCells.push("");

    const placeGroups = placeCategories.map((category) => {
      const matchesCategory = (value) =>
        String(value || "").trim().toLowerCase() === category.toLowerCase();
      return {
        category,
        items: [
          ...publishedPlaces
            .filter((place) => matchesCategory(place.cat || place.category))
            .map((item) => ({ item, collection: "places" })),
          ...standaloneVisits
            .filter((visit) => matchesCategory(visit.category))
            .map((item) => ({ item, collection: "visited" })),
        ],
      };
    });
    const mapPlaces = publishedPlaces.length ? publishedPlaces : data.places;
    const mapPlaceNames = new Set(
      mapPlaces.map((place) => String(place.name || "").trim().toLowerCase()),
    );
    const mapItems = [
      ...mapPlaces.map((item) => ({ item, collection: "places" })),
      ...standaloneVisits
        .filter((visit) => !mapPlaceNames.has(String(visit.name || "").trim().toLowerCase()))
        .map((item) => ({ item, collection: "visited" })),
    ];
    const mapCategoryColors = {
      Nature: "#6fc196",
      Culture: "#b39cf2",
      Views: "#e7d650",
      "Food & Markets": "#f39b52",
      Transport: "#74b7f4",
    };
    const getMapItemCategory = ({ item, collection }) =>
      collection === "visited" ? item.category : item.cat || item.category;
    const mapItemKey = ({ item, collection }) => `${collection}:${item.id}`;
    const mapQuery = mapSearchQuery.trim().toLowerCase();
    const visibleMapItems = mapItems.filter((entry) => {
      const category = String(getMapItemCategory(entry) || "");
      const matchesCategory =
        mapCategoryFilter === "All" ||
        category.trim().toLowerCase() === mapCategoryFilter.toLowerCase();
      const matchesSearch =
        !mapQuery ||
        `${entry.item.name || ""} ${category}`.toLowerCase().includes(mapQuery);
      return matchesCategory && matchesSearch;
    });
    const mapCategoryCounts = Object.fromEntries(
      placeCategories.map((category) => [
        category,
        mapItems.filter(
          (entry) =>
            String(getMapItemCategory(entry) || "").trim().toLowerCase() ===
            category.toLowerCase(),
        ).length,
      ]),
    );
    if (!visibleMapItems.some((entry) => mapItemKey(entry) === selectedMapItemKey)) {
      selectedMapItemKey = visibleMapItems.length ? mapItemKey(visibleMapItems[0]) : "";
    }
    const selectedMapItem = visibleMapItems.find(
      (entry) => mapItemKey(entry) === selectedMapItemKey,
    );
    const mapPosition = (entry, index) => {
      const x = Number(entry.item.x);
      const y = Number(entry.item.y);
      if (
        entry.collection === "places" &&
        entry.item.x !== "" &&
        entry.item.y !== "" &&
        Number.isFinite(x) &&
        Number.isFinite(y)
      ) {
        return {
          left: Math.max(7, Math.min(93, x / 700 * 100)),
          top: Math.max(24, Math.min(76, y / 350 * 100)),
        };
      }

      const name = String(entry.item.name || index);
      const hash = Array.from(name).reduce(
        (value, character) => (value * 31 + character.charCodeAt(0)) >>> 0,
        0,
      );
      return {
        left: 18 + hash % 68,
        top: 37 + (hash >>> 8) % 38,
      };
    };
    const draftQueue = [
      ...placeDrafts.map((item) => ({ name: item.name, detail: "Place" })),
      ...newsDrafts.map((item) => ({ name: item.title, detail: "News" })),
      ...visitedDrafts.map((item) => ({ name: item.name, detail: "Visited place" })),
      ...parkingDrafts.map((item) => ({ name: item.name, detail: "Parking" })),
    ].slice(0, 5);

    $("dashboard-content").innerHTML =
      (empty
        ? '<div class="panel empty-state" style="margin-bottom:16px"><b>Your database is empty.</b> <button class="btn sm" id="seed" type="button">Load sample data</button></div>'
        : "") +
      `<section class="naviq-kpis" aria-label="Dashboard summary">
        <article class="naviq-stat">
          <span>Published places</span>
          <small>of ${totalPlaces} places</small>
          <strong>${publishedPlaces.length}</strong>
          <b class="${publishedPercent >= 80 ? "positive" : ""}">${publishedPercent}% live</b>
        </article>
        <article class="naviq-stat">
          <span>Drafts</span>
          <small>Waiting for review</small>
          <strong>${totalDrafts}</strong>
          <button class="naviq-link negative" type="button" data-jump="places">↘ Review</button>
        </article>
        <article class="naviq-stat">
          <span>Visited places</span>
          <small>Avg rating ${averageVisitRating}</small>
          <strong>${data.visited.length}</strong>
          <b class="positive">↗ +${monthlyVisits} this month</b>
        </article>
      </section>
      <section class="naviq-main">
        <article class="naviq-panel places-panel">
          <div class="naviq-panel-head">
            <h2>My places</h2>
            <span>${publishedPlaces.length} live · ${standaloneVisits.length} visits</span>
          </div>
          ${placeGroups.map((group) => `
            <section class="place-category" data-category="${esc(group.category)}">
              <div class="place-category-head">
                <h3><span class="place-category-dot" aria-hidden="true"></span>${esc(group.category)}</h3>
                <span>${group.items.length} ${group.items.length === 1 ? "place" : "places"}</span>
              </div>
              ${group.items.length
                ? `<div class="place-chips">${group.items.map(({ item, collection }) => `<button type="button" data-place-id="${esc(item.id)}" data-place-collection="${collection}" aria-label="${esc(item.name)}${collection === "visited" ? " (visited place)" : ""}">${esc(item.name)}</button>`).join("")}</div>`
                : '<span class="place-empty">No places yet</span>'}
            </section>`).join("")}
        </article>
        <article class="naviq-panel activity-panel">
          <div class="naviq-panel-head map-panel-head">
            <h2>Map</h2>
            <span>${mapItems.length} ${mapItems.length === 1 ? "place" : "places"}</span>
          </div>
          <div class="naviq-map${selectedMapDetail === "terrain" ? " is-terrain" : ""}${mapSatelliteMode ? " is-satellite" : ""}${mapGlobeView ? " is-globe" : ""}${mapLabelsVisible ? "" : " is-labels-hidden"}" aria-label="Map preview of saved places">
            <div class="map-canvas" style="transform:scale(${mapZoomLevel})">
              <svg class="map-streets" viewBox="0 0 700 350" preserveAspectRatio="none" aria-hidden="true">
                <path class="map-contour" d="M-25 55 C60 3 127 14 178 59 S280 120 359 67 495 8 566 48 659 98 735 38"/>
                <path class="map-contour" d="M-25 78 C62 25 126 36 168 79 S281 143 366 91 493 32 558 71 660 119 735 61"/>
                <path class="map-contour" d="M-25 302 C49 246 123 260 184 301 S298 359 372 315 504 249 575 289 658 340 735 284"/>
                <path class="map-contour" d="M-25 280 C49 224 123 238 184 279 S298 337 372 293 504 227 575 267 658 318 735 262"/>
                <path class="map-contour" d="M455 -20 C399 34 419 82 474 110 S542 167 507 207 476 275 532 321 616 360 665 374"/>
                <path class="map-road map-road-major" d="M-30 252 C95 226 154 273 265 238 S470 195 730 239"/>
                <path class="map-road" d="M74 -20 C111 62 91 122 131 194 S167 286 141 376"/>
                <path class="map-road" d="M377 -24 C341 56 393 108 370 176 S334 282 365 377"/>
                <path class="map-road" d="M-22 111 C130 93 204 130 327 100 S545 83 723 115"/>
                <path class="map-road" d="M523 -20 C488 45 515 91 552 147 S599 256 579 371"/>
                <path class="map-road-center" d="M-30 252 C95 226 154 273 265 238 S470 195 730 239"/>
                <text x="105" y="95">SESSION ROAD</text>
                <text x="520" y="184" transform="rotate(73 520 184)">BAGUIO CITY</text>
              </svg>
              ${visibleMapItems.map((entry, index) => {
                const position = mapPosition(entry, index);
                const category = String(getMapItemCategory(entry) || "");
                const color = mapCategoryColors[category] || "#f39b52";
                const key = mapItemKey(entry);
                return `<button
                  type="button"
                  class="map-pin${key === selectedMapItemKey ? " is-selected" : ""}"
                  style="left:${position.left}%;top:${position.top}%;--map-pin-color:${color}"
                  data-map-select="${esc(entry.item.id)}"
                  data-map-collection="${entry.collection}"
                  aria-label="Select ${esc(entry.item.name)}"
                  aria-pressed="${key === selectedMapItemKey}"
                  title="${esc(entry.item.name)}"
                ><span class="map-pin-marker" aria-hidden="true"></span><span class="map-pin-label">${esc(entry.item.name)}</span></button>`;
              }).join("")}
            </div>
            <div class="map-top-tools">
              <label class="map-search" for="map-place-search">
                <span aria-hidden="true">⌕</span>
                <input id="map-place-search" type="search" value="${esc(mapSearchQuery)}" placeholder="Search your places" autocomplete="off">
              </label>
              <div class="map-filters" role="group" aria-label="Filter map places">
                <button type="button" class="map-filter${mapCategoryFilter === "All" ? " is-active" : ""}" data-map-filter="All" aria-pressed="${mapCategoryFilter === "All"}">All <span>${mapItems.length}</span></button>
                ${placeCategories.filter((category) => mapCategoryCounts[category] > 0).map((category) => `
                  <button type="button" class="map-filter${mapCategoryFilter === category ? " is-active" : ""}" data-map-filter="${esc(category)}" aria-pressed="${mapCategoryFilter === category}">
                    <i style="--map-pin-color:${mapCategoryColors[category]}" aria-hidden="true"></i>${esc(category === "Food & Markets" ? "Food" : category)} <span>${mapCategoryCounts[category]}</span>
                  </button>`).join("")}
              </div>
            </div>
            <button type="button" class="map-layers-launcher" data-map-layers-toggle aria-label="Open map details" aria-expanded="${mapLayersPanelOpen}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 7 9-4 9 4-9 4-9-4Zm0 5 9 4 9-4M3 17l9 4 9-4"/></svg>
              <span>Layers</span>
            </button>
            ${mapLayersPanelOpen ? `<section class="map-layer-panel" role="dialog" aria-label="Map details">
              <header class="map-layer-panel-head">
                <h3>Map details</h3>
                <button type="button" data-map-layers-close aria-label="Back to map layers">← Back</button>
              </header>
              <div class="map-layer-options" aria-label="Map details">
                ${[
                  ["transit", "Transit", "M"],
                  ["traffic", "Traffic", "↗"],
                  ["biking", "Biking", "↔"],
                  ["terrain", "Terrain", "▲"],
                  ["street-view", "Street View", "●"],
                  ["wildfires", "Wildfires", "♨"],
                  ["air-quality", "Air Quality", "≋"],
                ].map(([key, label, icon]) => {
                  const active = selectedMapDetail === key;
                  return `<button type="button" class="map-layer-option${active ? " is-active" : ""}" data-map-detail="${key}" aria-pressed="${active}">
                    <span class="map-layer-art map-art-${key}" aria-hidden="true"><i>${icon}</i></span>
                    <span>${label}</span>
                  </button>`;
                }).join("")}
              </div>
              <hr>
              <h4>Map tools</h4>
              <div class="map-tool-options">
                <button type="button" data-map-tool="travel-time"><span class="map-tool-art travel-time-art" aria-hidden="true">◉</span><span>Travel time</span></button>
                <button type="button" data-map-tool="measure"><span class="map-tool-art measure-art" aria-hidden="true">／</span><span>Measure</span></button>
              </div>
              <hr>
              <h4>Map type</h4>
              <div class="map-type-options" role="group" aria-label="Map type">
                <button type="button" class="map-type-option${mapSatelliteMode ? "" : " is-active"}" data-map-type="default" aria-pressed="${!mapSatelliteMode}">
                  <span class="map-type-art map-type-default" aria-hidden="true"></span><span>Default</span>
                </button>
                <button type="button" class="map-type-option${mapSatelliteMode ? " is-active" : ""}" data-map-type="satellite" aria-pressed="${mapSatelliteMode}">
                  <span class="map-type-art map-type-satellite" aria-hidden="true"></span><span>Satellite</span>
                </button>
              </div>
              <div class="map-layer-preferences">
                <button type="button" data-map-preference="globe" aria-pressed="${mapGlobeView}"><i aria-hidden="true">${mapGlobeView ? "✓" : ""}</i>Globe view <span aria-hidden="true">?</span></button>
                <button type="button" data-map-preference="labels" aria-pressed="${mapLabelsVisible}"><i aria-hidden="true">${mapLabelsVisible ? "✓" : ""}</i>Labels</button>
              </div>
            </section>` : ""}
            ${visibleMapItems.length ? "" : '<p class="map-empty">No places match your search.</p>'}
            <div class="map-controls" aria-label="Map controls">
              <button type="button" data-map-zoom="in" aria-label="Zoom in">+</button>
              <button type="button" data-map-zoom="out" aria-label="Zoom out">−</button>
              <button type="button" data-map-reset aria-label="Reset map view">⌖</button>
            </div>
            ${selectedMapItem ? (() => {
              const { item, collection } = selectedMapItem;
              const category = String(getMapItemCategory(selectedMapItem) || "Place");
              const details = collection === "visited"
                ? `${category} · Visited ${item.date || "date not set"}`
                : `${category} · ${item.type || "Place"}`;
              const query = item.q || `${item.name}, Baguio City`;
              const rating = Number(item.rating);
              return `<div class="map-place-card">
                <div class="map-place-copy">
                  <div class="map-place-title">
                    <i style="--map-pin-color:${mapCategoryColors[category] || "#f39b52"}" aria-hidden="true"></i>
                    <b>${esc(item.name)}</b>
                    ${collection === "visited" && Number.isFinite(rating) ? `<span class="map-place-rating" aria-label="${rating} out of 5 stars">${"★".repeat(Math.max(0, Math.min(5, rating)))}</span>` : ""}
                  </div>
                  <small>${esc(details)}</small>
                </div>
                <div class="map-place-actions">
                  <a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(query)}" target="_blank" rel="noopener noreferrer">Directions</a>
                  <button type="button" data-place-id="${esc(item.id)}" data-place-collection="${collection}">View details</button>
                </div>
              </div>`;
            })() : ""}
          </div>
        </article>
      </section>
      <section class="naviq-bottom">
        <article class="naviq-panel calendar-panel">
          <div class="calendar-head">
            <button type="button" data-calendar-month="-1" aria-label="Previous month">‹</button>
            <h2 aria-live="polite" aria-atomic="true">${esc(monthName)}</h2>
            <button type="button" data-calendar-month="1" aria-label="Next month">›</button>
          </div>
          <div class="calendar-weekdays" aria-hidden="true"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
          <div class="calendar-grid">${calendarCells.join("")}</div>
          <div class="calendar-legend" role="group" aria-label="Calendar legend">
            <span><i class="calendar-legend-dot visit-dot" aria-hidden="true"></i>Visit</span>
            <span><i class="calendar-legend-dot today-dot" aria-hidden="true"></i>Today</span>
          </div>
        </article>
        <article class="naviq-panel visits-panel">
          <div class="naviq-panel-head">
            <h2>Latest visits</h2>
            <button
              type="button"
              data-toggle-visits
              aria-label="${latestVisitsExpanded ? "Collapse" : "Expand"} latest visits"
              aria-expanded="${latestVisitsExpanded}"
              aria-controls="latest-visits-content"
            ><span aria-hidden="true">›</span></button>
          </div>
          <div id="latest-visits-content"${latestVisitsExpanded ? "" : " hidden"}>
            ${recentVisited.length
              ? `<div class="visit-list">${recentVisited.map((item) => {
                  const initials = String(item.name || "?").split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase();
                  const rating = Math.max(0, Math.min(5, Number(item.rating) || 0));
                  return `<button type="button" class="visit-row" data-place-id="${esc(item.id)}" data-place-collection="visited">
                    <span class="visit-avatar">${esc(initials)}</span>
                    <span class="visit-copy"><b>${esc(item.name)}</b><small>${esc(item.category)} · ${item.status === "Draft" ? "✎ Draft" : "✓ Published"}</small></span>
                    <span class="visit-meta"><span aria-label="${rating} out of 5 stars">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</span><small>${esc(item.date || "")}</small></span>
                  </button>`;
                }).join("")}</div>`
              : '<div class="empty">No visited places recorded yet.</div>'}
          </div>
        </article>
      </section>
      ${draftQueue.length ? `<section class="naviq-review"><h2>Needs review</h2>${draftQueue.map((item) => `<div><b>${esc(item.name)}</b><span>${esc(item.detail)}</span></div>`).join("")}</section>` : ""}`;

    const seedButton = $("seed");
    if (seedButton) seedButton.addEventListener("click", seedData);

    const mapLayersButton = document.querySelector(".map-layers-launcher");
    if (mapLayersButton) {
      mapLayersButton.onclick = () => {
        mapLayersPanelOpen = true;
        renderDashboard();
        const closeButton = document.querySelector(".map-layer-panel-head button");
        if (closeButton) closeButton.focus();
      };
    }

    const mapLayersCloseButton = document.querySelector(".map-layer-panel-head button");
    if (mapLayersCloseButton) {
      mapLayersCloseButton.onclick = () => {
        mapLayersPanelOpen = false;
        renderDashboard();
        const layersButton = document.querySelector(".map-layers-launcher");
        if (layersButton) layersButton.focus();
      };
    }

    const mapViewport = document.querySelector(".naviq-map");
    if (mapViewport) {
      mapViewport.addEventListener(
        "wheel",
        (event) => {
          if (
            event.target.closest(".map-layer-panel") ||
            event.target.closest(".map-top-tools")
          ) {
            return;
          }

          event.preventDefault();
          const nextZoom = Math.max(
            0.8,
            Math.min(1.7, mapZoomLevel + (event.deltaY < 0 ? 0.1 : -0.1)),
          );
          if (nextZoom === mapZoomLevel) return;
          mapZoomLevel = nextZoom;
          const mapCanvas = document.querySelector(".map-canvas");
          if (mapCanvas) mapCanvas.style.transform = `scale(${mapZoomLevel})`;
        },
        { passive: false },
      );
    }

    $("dashboard-content").onclick = (event) => {
      if (
        mapLayersPanelOpen &&
        !event.target.closest(".map-layer-panel") &&
        !event.target.closest(".map-layers-launcher")
      ) {
        mapLayersPanelOpen = false;
        const panel = document.querySelector(".map-layer-panel");
        if (panel) panel.remove();
        const layersButton = document.querySelector(".map-layers-launcher");
        if (layersButton) layersButton.setAttribute("aria-expanded", "false");
      }

      const mapDetailButton = event.target.closest("[data-map-detail]");
      if (mapDetailButton) {
        const detail = mapDetailButton.dataset.mapDetail;
        selectedMapDetail = selectedMapDetail === detail ? "" : detail;
        mapLayersPanelOpen = false;
        renderDashboard();
        const layersButton = document.querySelector(".map-layers-launcher");
        if (layersButton) layersButton.focus();
        return;
      }

      const mapTypeButton = event.target.closest("[data-map-type]");
      if (mapTypeButton) {
        mapSatelliteMode = mapTypeButton.dataset.mapType === "satellite";
        mapLayersPanelOpen = false;
        renderDashboard();
        const layersButton = document.querySelector(".map-layers-launcher");
        if (layersButton) layersButton.focus();
        return;
      }

      const mapPreferenceButton = event.target.closest("[data-map-preference]");
      if (mapPreferenceButton) {
        if (mapPreferenceButton.dataset.mapPreference === "labels") {
          mapLabelsVisible = !mapLabelsVisible;
        } else {
          mapGlobeView = !mapGlobeView;
        }
        mapLayersPanelOpen = false;
        renderDashboard();
        const layersButton = document.querySelector(".map-layers-launcher");
        if (layersButton) layersButton.focus();
        return;
      }

      const mapToolButton = event.target.closest("[data-map-tool]");
      if (mapToolButton) {
        mapLayersPanelOpen = false;
        renderDashboard();
        const layersButton = document.querySelector(".map-layers-launcher");
        if (layersButton) layersButton.focus();
        toast("Map tools need live geographic data and are not available in this preview.");
        return;
      }

      const mapFilterButton = event.target.closest("[data-map-filter]");
      if (mapFilterButton) {
        const nextFilter = mapFilterButton.dataset.mapFilter;
        mapCategoryFilter = mapCategoryFilter === nextFilter ? "All" : nextFilter;
        renderDashboard();
        return;
      }

      const mapZoomButton = event.target.closest("[data-map-zoom]");
      if (mapZoomButton) {
        mapZoomLevel = Math.max(
          0.8,
          Math.min(1.7, mapZoomLevel + (mapZoomButton.dataset.mapZoom === "in" ? 0.15 : -0.15)),
        );
        renderDashboard();
        return;
      }

      if (event.target.closest("[data-map-reset]")) {
        mapZoomLevel = 1;
        mapCategoryFilter = "All";
        mapSearchQuery = "";
        renderDashboard();
        return;
      }

      const mapPin = event.target.closest("[data-map-select]");
      if (mapPin) {
        selectedMapItemKey = `${mapPin.dataset.mapCollection}:${mapPin.dataset.mapSelect}`;
        renderDashboard();
        return;
      }

      const visitsToggle = event.target.closest("[data-toggle-visits]");
      if (visitsToggle) {
        latestVisitsExpanded = !latestVisitsExpanded;
        renderDashboard();
        return;
      }

      const monthButton = event.target.closest("[data-calendar-month]");
      if (monthButton) {
        dashboardCalendarMonth = new Date(
          dashboardCalendarMonth.getFullYear(),
          dashboardCalendarMonth.getMonth() + Number(monthButton.dataset.calendarMonth),
          1,
        );
        renderDashboard();
        return;
      }

      const dateButton = event.target.closest("[data-calendar-date]");
      if (dateButton) {
        const dateKey = dateButton.dataset.calendarDate;
        selectedDashboardDate = dateKey;
        const selectedDate = new Date(`${dateKey}T00:00:00`);
        const formattedDate = selectedDate.toLocaleDateString("en-US", {
          dateStyle: "long",
        });
        const visits = data.visited.filter(
          (item) => item.date && String(item.date).slice(0, 10) === dateKey,
        );
        renderDashboard();
        toast(
          visits.length
            ? `${visits.length} ${visits.length === 1 ? "visit" : "visits"} on ${formattedDate}: ${visits.map((item) => item.name || "Unnamed visit").join(", ")}`
            : `No visits on ${formattedDate}.`,
        );
        return;
      }

      const jump = event.target.closest("[data-jump]");
      if (jump) {
        tab = jump.dataset.jump;
        query = "";
        filter = "All";
        statusFilter = "All";
        renderNav();
        renderView();
        return;
      }

      const placeButton = event.target.closest("[data-place-id]");
      if (placeButton) {
        const collection = placeButton.dataset.placeCollection || "places";
        const item = data[collection].find(
          (record) => record.id === placeButton.dataset.placeId,
        );
        if (item) openForm(collection, item);
      }
    };

    $("dashboard-content").oninput = (event) => {
      const mapSearchInput = event.target.closest("#map-place-search");
      if (!mapSearchInput) return;
      const cursorPosition = mapSearchInput.selectionStart;
      mapSearchQuery = mapSearchInput.value;
      renderDashboard();
      const updatedSearchInput = $("map-place-search");
      updatedSearchInput.focus();
      updatedSearchInput.setSelectionRange(cursorPosition, cursorPosition);
    };
  }

  function renderSettingsView(view) {
    const allItems = [...data.places, ...data.visited, ...data.news, ...data.parking];
    const publishedCount = allItems.filter((item) => (item.status || "Published") === "Published").length;
    const draftCount = allItems.filter((item) => item.status === "Draft").length;
    view.innerHTML =
      '<div class="places-page-head"><div><span class="places-eyebrow">Admin tools</span><h1>Settings</h1></div></div>' +
      `<div class="settings-layout">
        <section class="places-admin-panel settings-profile">
          <div class="settings-panel-heading"><h2>Site profile</h2><p>Contact details shown to guide visitors.</p></div>
          <div class="settings-form">
            <label for="s1">Site name</label><input id="s1" autocomplete="organization">
            <label for="s3">Contact email <span aria-hidden="true">*</span></label><input id="s3" type="email" required autocomplete="email" placeholder="info@example.com">
            <button class="btn" id="ss" type="button">Save settings</button>
            <p class="settings-feedback" id="settings-feedback" role="status" aria-live="polite"></p>
          </div>
        </section>
        <section class="places-admin-panel settings-data">
          <div class="settings-panel-heading"><h2>Content &amp; backups</h2><p>Download content or restore a JSON backup.</p></div>
          <div class="settings-summary">
            <div><small>Published</small><b>${publishedCount}</b></div>
            <div><small>Drafts</small><b>${draftCount}</b></div>
          </div>
          <div class="settings-export-list">
            <button class="btn alt" data-export="places" type="button">Places (${data.places.length})</button>
            <button class="btn alt" data-export="visited" type="button">Visits (${data.visited.length})</button>
            <button class="btn alt" data-export="news" type="button">News (${data.news.length})</button>
            <button class="btn alt" data-export="parking" type="button">Parking (${data.parking.length})</button>
            <button class="btn alt" data-export="all" type="button">All data</button>
          </div>
          <input id="backup-file" class="sr-only" type="file" accept="application/json,.json">
          <button class="btn alt" id="import-backup" type="button">↑ Import backup</button>
          <p class="settings-help">Import merges records by ID. Existing records with matching IDs will be replaced.</p>
        </section>
        <section class="settings-danger">
          <div><b>Danger zone</b><small>Remove all places, visits, news, and parking records.</small></div>
          <button class="btn danger" id="reset-data" type="button">Reset all data</button>
        </section>
      </div>`;

    fill = updateSettingsFields;
    updateSettingsFields();

    $("ss").addEventListener("click", () => {
      const email = $("s3").value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        $("settings-feedback").textContent = "Enter a valid contact email address.";
        $("settings-feedback").className = "settings-feedback error";
        $("s3").focus();
        return;
      }
      const nextSettings = {
        siteName: $("s1").value.trim() || "The Baguio Guide",
        email,
      };
      database
        .doc("settings/site")
        .set(nextSettings)
        .then(() => {
          $("settings-feedback").textContent = "Saved just now";
          $("settings-feedback").className = "settings-feedback success";
        })
        .catch((error) => {
          $("settings-feedback").textContent = error.message || "Could not save settings.";
          $("settings-feedback").className = "settings-feedback error";
          showError(error);
        });
    });

    view.addEventListener("click", async (event) => {
      const button = event.target.closest("[data-export]");
      if (button) {
        downloadJson(button.dataset.export);
        return;
      }
      if (event.target.closest("#import-backup")) {
        $("backup-file").click();
        return;
      }
      if (event.target.closest("#reset-data")) {
        const approved = await askForConfirmation(
          "Reset all data?",
          "Delete all places, visits, news, and parking records? This cannot be undone.",
          "Reset all data",
        );
        if (!approved) return;
        Promise.all(
          Object.keys(data).flatMap((collection) =>
            data[collection].map((item) =>
              database.collection(collection).doc(item.id).delete(),
            ),
          ),
        )
          .then(() => {
            $("settings-feedback").textContent = "All content has been removed.";
            $("settings-feedback").className = "settings-feedback success";
          })
          .catch((error) => {
            $("settings-feedback").textContent = error.message || "Could not reset content.";
            $("settings-feedback").className = "settings-feedback error";
            showError(error);
          });
      }
    });

    $("backup-file").addEventListener("change", async () => {
      const file = $("backup-file").files[0];
      if (!file) return;
      try {
        if (file.size > 5 * 1024 * 1024) {
          throw new Error("Backup files must be 5 MB or smaller.");
        }
        const payload = JSON.parse(await file.text());
        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
          throw new Error("Choose a valid Baguio Guide JSON backup.");
        }
        const collectionKeys = ["places", "visited", "news", "parking"];
        const includedKeys = collectionKeys.filter((collection) =>
          Object.prototype.hasOwnProperty.call(payload, collection),
        );
        if (
          Object.prototype.hasOwnProperty.call(payload, "settings") &&
          (!payload.settings || typeof payload.settings !== "object" || Array.isArray(payload.settings))
        ) {
          throw new Error("The backup settings record is invalid.");
        }
        if (
          includedKeys.some((collection) => !Array.isArray(payload[collection])) ||
          (includedKeys.length === 0 &&
            (!payload.settings || typeof payload.settings !== "object"))
        ) {
          throw new Error("Choose a valid Baguio Guide JSON backup.");
        }
        for (const collection of includedKeys) {
          if (payload[collection].some((item) => !item || typeof item !== "object" || Array.isArray(item))) {
            throw new Error(`The ${collection} backup contains an invalid record.`);
          }
        }
        if (
          !(await askForConfirmation(
            "Import backup?",
            "Import these records? Matching IDs will be overwritten.",
            "Import backup",
          ))
        ) return;

        const jobs = includedKeys.flatMap((collection) =>
          payload[collection].map((record, index) => {
            const values = { ...record };
            const id =
              typeof values.id === "string" && values.id
                ? values.id
                : `import${Date.now().toString(36)}${index}${Math.random().toString(36).slice(2, 6)}`;
            delete values.id;
            return database.collection(collection).doc(id).set(values);
          }),
        );
        if (payload.settings && typeof payload.settings === "object" && !Array.isArray(payload.settings)) {
          jobs.push(database.doc("settings/site").set(payload.settings));
        }
        await Promise.all(jobs);
        $("settings-feedback").textContent = "Backup imported successfully.";
        $("settings-feedback").className = "settings-feedback success";
      } catch (error) {
        $("settings-feedback").textContent = error.message || "Could not import this backup.";
        $("settings-feedback").className = "settings-feedback error";
      } finally {
        $("backup-file").value = "";
      }
    });
  }

  function updateSettingsFields() {
    $("s1").value = settings.siteName;
    $("s3").value = settings.email;
  }

  function downloadJson(kind) {
    let payload;
    if (kind === "places") {
      payload = {
        places: data.places.filter((place) => place.status === "Published"),
      };
    } else if (kind === "news") {
      payload = data.news
        .filter((item) => (item.status || "Published") === "Published")
        .map(({ title, date, category, summary, url, publishOn, expiresOn }) => ({
          title,
          date,
          category,
          summary,
          url,
          publishOn,
          expiresOn,
        }));
    } else if (kind === "visited") {
      payload = {
        visited: data.visited.filter((item) => (item.status || "Published") === "Published"),
      };
    } else if (kind === "parking") {
      payload = {
        parking: data.parking.filter((item) => (item.status || "Published") === "Published"),
      };
    } else {
      payload = { settings, places: data.places, visited: data.visited, news: data.news, parking: data.parking };
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `baguio-${kind}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function seedData() {
    const samples = [
      ["Burnham Park", "Attraction", "Nature", "Central park with a boating lake.", 376, 207, "Burnham Park, Baguio", "Free entry"],
      ["Mines View Park", "Attraction", "Views", "Lookout over the Itogon mountains.", 682, 149, "Mines View Park, Baguio", "Sunset views"],
      ["Baguio Cathedral", "Attraction", "Culture", "Pink twin-spired cathedral on Session Road.", 424, 184, "Baguio Cathedral, Baguio", "Free entry"],
      ["Mabini St. terminal", "Jeepney terminal", "Transport", "Jeepneys to Mines View and Wright Park.", 424, 214, "Lower Mabini Street jeepney terminal, Baguio", "Approximate spot"],
      ["Gov. Pack Rd bus terminals", "Bus terminal", "Transport", "Victory Liner and Genesis buses to Manila.", 452, 168, "Victory Liner Governor Pack Road, Baguio", "Book ahead on holidays"],
    ];

    const visitedSamples = [
      ["Burnham Park", "2026-12-12", "Nature", 5, "Boat ride and an easy walk around the lake.", "Published"],
      ["Tam-awan Village", "2026-12-10", "Culture", 4, "Art galleries and traditional village exhibits.", "Published"],
      ["Mines View Park", "2026-12-08", "Views", 5, "Mountain views were best before sunset.", "Draft"],
    ];

    const parkingSamples = [
      ["Burnham Park parking", "Public", "Burnham Park, Baguio City", 120, "Varies by operator", "Open 24 hours", "Use designated public parking areas.", "Published"],
      ["SM City Baguio parking", "Mall", "Luna Road, Baguio City", 500, "See mall rate board", "Mall hours", "Vehicles are subject to mall parking rules.", "Published"],
    ];

    Promise.all([
      ...samples.map((sample, index) =>
        database
          .collection("places")
          .doc(`seedp${index}`)
          .set({
            name: sample[0],
            type: sample[1],
            cat: sample[2],
            desc: sample[3],
            x: sample[4],
            y: sample[5],
            q: sample[6],
            tip: sample[7],
            status: "Published",
          }),
      ),
      ...visitedSamples.map((sample, index) =>
        database.collection("visited").doc(`seedv${index}`).set({
          name: sample[0],
          date: sample[1],
          category: sample[2],
          rating: sample[3],
          notes: sample[4],
          status: sample[5],
        }),
      ),
      ...parkingSamples.map((sample, index) =>
        database.collection("parking").doc(`seedpk${index}`).set({
          name: sample[0],
          type: sample[1],
          location: sample[2],
          capacity: sample[3],
          fee: sample[4],
          hours: sample[5],
          notes: sample[6],
          status: sample[7],
        }),
      ),
    ])
      .then(() => toast("Sample data loaded"))
      .catch(showError);
  }

  function start() {
    const timeout = setTimeout(() => {
      if (!freshlyLoaded.places) {
        toast("Still connecting to the database…");
      }
    }, 10000);

    database.collection("places").onSnapshot(
      (snapshot) => {
        data.places = snapshot.docs.map((documentSnapshot) =>
          Object.assign(
            { id: documentSnapshot.id },
            documentSnapshot.data(),
          ),
        );
        if (!snapshot.metadata.fromCache) {
          freshlyLoaded.places = true;
          clearTimeout(timeout);
        }
        if (fill) fill();
      },
      (error) => toast(`Database error: ${error.message}`),
    );

    database.collection("news").onSnapshot(
      (snapshot) => {
        data.news = snapshot.docs.map((documentSnapshot) =>
          Object.assign(
            { id: documentSnapshot.id },
            documentSnapshot.data(),
          ),
        );
        freshlyLoaded.news = true;
        if (fill) fill();
      },
      (error) => toast(`News database error: ${error.message}`),
    );

    database.collection("visited").onSnapshot(
      (snapshot) => {
        data.visited = snapshot.docs.map((documentSnapshot) =>
          Object.assign({ id: documentSnapshot.id }, documentSnapshot.data()),
        );
        freshlyLoaded.visited = true;
        if (fill) fill();
      },
      (error) => toast(`Visited places database error: ${error.message}`),
    );

    database.collection("parking").onSnapshot(
      (snapshot) => {
        data.parking = snapshot.docs.map((documentSnapshot) =>
          Object.assign({ id: documentSnapshot.id }, documentSnapshot.data()),
        );
        freshlyLoaded.parking = true;
        if (fill) fill();
      },
      (error) => toast(`Parking database error: ${error.message}`),
    );

    database.doc("settings/site").onSnapshot((snapshot) => {
      if (snapshot.exists) {
        const next = snapshot.data();
        settings = {
          siteName: next.siteName || settings.siteName,
          email: next.email || "",
        };
      }
      if (fill) fill();
    });

    const logoutButton = $("admin-logout");
    if (logoutButton) {
      logoutButton.addEventListener("click", () => {
        sessionStorage.removeItem("tbg-admin-session");
        localStorage.removeItem("tbg-admin-session");
        window.location.replace("admin_login.html");
      });
    }

    $("gate").hidden = true;
    $("app").hidden = false;
    renderNav();
    renderView();
  }

  (async function initialize() {
    try {
      if (typeof claude === "undefined" || typeof claude.use !== "function") {
        const sessionKey = "tbg-admin-session";
        const hasSession =
          sessionStorage.getItem(sessionKey) || localStorage.getItem(sessionKey);
        if (!hasSession) {
          window.location.replace("admin_login.html");
          return;
        }
        database = createLocalDatabase();
        $("mode-banner").textContent =
          "Local demo mode: changes are saved only in this browser.";
        $("mode-banner").hidden = false;
        start();
        return;
      }

      const user = await claude.use("user");
      const db = await claude.use("db");
      const canEdit = user ? await user.canEdit() : false;
      if (!db || !canEdit) {
        $("gate").innerHTML =
          "<h2>Admin access only</h2><p>Sign in with an account that has Editor or Owner access to this page.</p>";
        return;
      }
      database = db;
      start();
    } catch (error) {
      $("gate").innerHTML =
        "<h2>Could not start the admin</h2>" +
        `<p>${esc(error && error.message ? error.message : "The hosted runtime could not initialize the admin.")}</p>` +
        "<p>Check that you are signed in and that this workspace has Editor or Owner access.</p>";
    }
  })();
})();