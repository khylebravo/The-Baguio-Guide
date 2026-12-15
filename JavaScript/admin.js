(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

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
          options: ["Public", "Private", "Mall", "Hotel", "Terminal"],
        },
        { key: "location", label: "Location or address", required: true, full: true },
        { key: "capacity", label: "Capacity", type: "number" },
        { key: "fee", label: "Parking fee", full: true },
        { key: "hours", label: "Operating hours", full: true },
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
  let filter = "All";
  let currentForm = null;
  let toastTimer = 0;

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
        tab = key;
        query = "";
        filter = "All";
        renderNav();
        renderView();
      });
      nav.appendChild(button);
    });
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
    } else {
      renderSettingsView(view);
    }
  }

  function renderListView(view, key) {
    const entity = entities[key];
    const filterField = entity.fields.find(
      (field) => field.key === entity.filter,
    );
    const options = ["All", ...filterField.options];

    view.innerHTML =
      `<h1>${esc(tabs.find((item) => item[0] === key)[1])}</h1>` +
      '<div class="bar"><input class="grow" id="q" type="search" placeholder="Search…" aria-label="Search">' +
      `<select id="fl" style="width:auto" aria-label="Filter">${options
        .map((option) => `<option>${esc(option)}</option>`)
        .join("")}</select>` +
      `<button class="btn" id="add" type="button">+ Add ${entity.title.toLowerCase()} </button></div>` +
      '<div class="tw"><table><thead><tr>' +
      entity.columns.map(([label]) => `<th>${label}</th>`).join("") +
      "<th></th></tr></thead><tbody id=\"tb\"></tbody></table></div>";

    $("fl").value = filter;
    $("q").value = query;
    $("q").addEventListener("input", () => {
      query = $("q").value.toLowerCase();
      renderRows();
    });
    $("fl").addEventListener("change", () => {
      filter = $("fl").value;
      renderRows();
    });
    $("add").addEventListener("click", () => openForm(key, null));

    $("tb").addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;

      const id = button.dataset.id;
      if (button.dataset.action === "edit") {
        openForm(key, findItem(key, id));
      }

      if (button.dataset.action === "delete") {
        if (button.dataset.confirming === "1") {
          database
            .collection(key)
            .doc(id)
            .delete()
            .then(() => toast("Deleted"))
            .catch(showError);
        } else {
          button.dataset.confirming = "1";
          button.textContent = "Sure?";
          setTimeout(() => {
            button.removeAttribute("data-confirming");
            button.textContent = "Delete";
          }, 3000);
        }
      }
    });

    fill = renderRows;
    renderRows();

    function renderRows() {
      const items = data[key]
        .filter(
          (item) =>
            (filter === "All" || item[entity.filter] === filter) &&
            (!query ||
              JSON.stringify(item).toLowerCase().includes(query)),
        )
        .sort((a, b) => String(a.name).localeCompare(String(b.name)));

      $("tb").innerHTML = items.length
        ? items
            .map(
              (item) =>
                "<tr>" +
                entity.columns
                  .map(([, render]) => `<td>${render(item)}</td>`)
                  .join("") +
                `<td style="white-space:nowrap"><button class="btn alt sm" data-action="edit" data-id="${esc(
                  item.id,
                )}" type="button">Edit</button> <button class="btn alt sm" data-action="delete" data-id="${esc(
                  item.id,
                )}" type="button">Delete</button></td></tr>`,
            )
            .join("")
        : `<tr><td colspan="${entity.columns.length + 1}" class="empty">${
            freshlyLoaded[key]
              ? "Nothing here yet. Add one, or load sample data from the Dashboard."
              : "Loading…"
          }</td></tr>`;
    }
  }

  function openForm(key, item) {
    const entity = entities[key];
    currentForm = { key, item };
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

        return `<div${field.full ? ' class="full"' : ""}><label for="f_${
          field.key
        }">${field.label}${field.required ? " *" : ""}</label>${input}</div>`;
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

  $("dcancel").addEventListener("click", closeForm);
  $("ov").addEventListener("click", (event) => {
    if (event.target === $("ov")) closeForm();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !$("ov").hidden) closeForm();
  });

  $("dsave").addEventListener("click", () => {
    if (!currentForm) return;
    const entity = entities[currentForm.key];
    const values = {};
    let message = "";

    entity.fields.forEach((field) => {
      let value = $(`f_${field.key}`).value.trim();
      if (field.type === "number") {
        value = value === "" ? 0 : Number(value);
      }
      if (field.required && value === "") {
        message ||= `Please fill in: ${field.label}.`;
      }
      if (field.key === "url" && value) {
        try {
          const url = new URL(value);
          if (url.protocol !== "https:") {
            message ||= "News source URLs must use HTTPS.";
          }
        } catch (_error) {
          message ||= "Please enter a valid news source URL.";
        }
      }
      values[field.key] = value;
    });

    if (message) {
      $("derr").textContent = message;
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
    const countType = (type) =>
      data.places.filter((place) => place.type === type).length;
    const drafts = data.places.filter((place) => place.status === "Draft");
    const newsDrafts = data.news.filter((item) => item.status === "Draft");
    const visitedDrafts = data.visited.filter((item) => item.status === "Draft");
    const parkingDrafts = data.parking.filter((item) => item.status === "Draft");
    const publishedNews = data.news.filter(
      (item) => (item.status || "Published") === "Published",
    );
    const publishedPlaces = data.places.filter((place) => place.status === "Published");
    const publishedVisited = data.visited.filter((item) => (item.status || "Published") === "Published");
    const publishedParking = data.parking.filter((item) => (item.status || "Published") === "Published");
    const totalDrafts = drafts.length + newsDrafts.length + visitedDrafts.length + parkingDrafts.length;
    const totalContent = publishedPlaces.length + publishedVisited.length + publishedNews.length + publishedParking.length;
    const publishedPercent = totalContent + totalDrafts
      ? Math.round((totalContent / (totalContent + totalDrafts)) * 100)
      : 0;
    const placeCategories = ["Nature", "Culture", "Views", "Food & Markets", "Transport"];
    const categoryCounts = placeCategories.map((category) =>
      publishedVisited.filter((item) => item.category === category).length,
    );
    const maxCategoryCount = Math.max(1, ...categoryCounts);
    const recentVisited = [...data.visited]
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
      .slice(0, 5);
    const empty = freshlyLoaded.places && data.places.length === 0;

    $("dashboard-content").innerHTML =
      (empty
        ? '<div class="panel" style="margin-bottom:16px"><b>Your database is empty.</b> <button class="btn sm" id="seed" type="button">Load sample data</button></div>'
        : "") +
      `<div class="stats">
        <div class="stat"><b>${publishedPlaces.length}</b><small>Published places</small></div>
        <div class="stat"><b>${drafts.length}</b><small>Drafts</small></div>
        <div class="stat"><b>${countType("Attraction")}</b><small>Attractions</small></div>
        <div class="stat"><b>${publishedVisited.length}</b><small>Visited places</small></div>
        <div class="stat"><b>${publishedNews.length}</b><small>Published news</small></div>
        <div class="stat"><b>${publishedParking.length}</b><small>Parking locations</small></div>
      </div>
      <div class="dashboard-grid">
        <section class="panel chart-panel">
          <div class="panel-heading"><div><span class="panel-kicker">Content health</span><h3>Published overview</h3></div><strong>${publishedPercent}%</strong></div>
          <div class="status-chart-wrap">
            <div class="status-donut" style="--published:${publishedPercent}; --draft:${100 - publishedPercent}" role="img" aria-label="${publishedPercent}% of content is published"><span>${publishedPercent}%</span></div>
            <div class="chart-legend">
              <div><i class="legend-published"></i><span>Published</span><b>${totalContent}</b></div>
              <div><i class="legend-draft"></i><span>Draft</span><b>${totalDrafts}</b></div>
            </div>
          </div>
        </section>
        <section class="panel chart-panel">
          <div class="panel-heading"><div><span class="panel-kicker">Travel log</span><h3>Visited by category</h3></div></div>
          <div class="bar-chart">
            ${placeCategories.map((category, index) => `
              <div class="bar-row">
                <span>${esc(category)}</span>
                <div class="bar-track"><i style="width:${(categoryCounts[index] / maxCategoryCount) * 100}%"></i></div>
                <b>${categoryCounts[index]}</b>
              </div>`).join("")}
          </div>
        </section>
        <section class="panel chart-panel">
          <div class="panel-heading"><div><span class="panel-kicker">Draft queue</span><h3>Needs review</h3></div><span class="count-chip">${totalDrafts}</span></div>
          ${
            totalDrafts
              ? `<ul class="l">${[
                  ...drafts.map((item) => ({ name: item.name, detail: "Place" })),
                  ...newsDrafts.map((item) => ({ name: item.title, detail: "News" })),
                  ...visitedDrafts.map((item) => ({ name: item.name, detail: "Visited place" })),
                  ...parkingDrafts.map((item) => ({ name: item.name, detail: "Parking" })),
                ].slice(0, 6)
              .map(
                (item) =>
                  `<li><span><b>${esc(item.name)}</b></span><span>${esc(
                    item.detail,
                  )}</span></li>`,
              )
              .join("")}</ul>`
              : '<div class="empty">No drafts need review.</div>'
          }
        </section>
        <section class="panel chart-panel">
          <div class="panel-heading"><div><span class="panel-kicker">Recent activity</span><h3>Visited places</h3></div></div>
          ${
            recentVisited.length
              ? `<ul class="l activity-list">${recentVisited.map((item) => `
                  <li><span><b>${esc(item.name)}</b><small>${esc(item.category)}${item.date ? ` · ${esc(item.date)}` : ""}</small></span><span class="activity-rating">${item.rating ? `${esc(item.rating)}★` : "—"}</span></li>`).join("")}</ul>`
              : '<div class="empty">No visited places recorded yet.</div>'
          }
        </section>
      </div>`;

    const seedButton = $("seed");
    if (seedButton) seedButton.addEventListener("click", seedData);
  }

  function renderSettingsView(view) {
    view.innerHTML =
      '<h1>Settings</h1>' +
      '<div class="panel" style="max-width:520px"><label for="s1">Site name</label><input id="s1"><label for="s3">Contact email</label><input id="s3" type="email"><p><button class="btn" id="ss" type="button">Save settings</button></p></div>' +
      '<div class="panel export-panel" style="max-width:520px;margin-top:16px"><h3>Export for the public site</h3><p style="color:var(--muted)">Download published content or everything as JSON for website updates.</p><button class="btn alt" data-export="places" type="button">Published places</button> <button class="btn alt" data-export="visited" type="button">Visited places</button> <button class="btn alt" data-export="news" type="button">Published news</button> <button class="btn alt" data-export="parking" type="button">Published parking</button> <button class="btn alt" data-export="all" type="button">All data</button></div>';

    fill = updateSettingsFields;
    updateSettingsFields();

    $("ss").addEventListener("click", () => {
      const nextSettings = {
        siteName: $("s1").value.trim() || "The Baguio Guide",
        email: $("s3").value.trim(),
      };
      database
        .doc("settings/site")
        .set(nextSettings)
        .then(() => toast("Settings saved"))
        .catch(showError);
    });

    view.addEventListener("click", (event) => {
      const button = event.target.closest("[data-export]");
      if (!button) return;
      downloadJson(button.dataset.export);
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
        .map(({ title, date, category, summary, url }) => ({
          title,
          date,
          category,
          summary,
          url,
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