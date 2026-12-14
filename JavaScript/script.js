const places = [
  {
    id: "burnham",
    n: "Burnham Park",
    c: "Nature",
    x: 376,
    y: 207,
    lx: -8,
    a: "end",
    q: "Burnham Park, Baguio",
    d: "The city’s central park, with a small lake for pedal boats, bike rentals and open lawns.",
    t: "Free entry",
  },
  {
    id: "session",
    n: "Session Road",
    c: "Food & Markets",
    x: 404,
    y: 200,
    lx: 10,
    a: "start",
    q: "Session Road, Baguio",
    d: "Baguio’s main street for cafés, bookshops, bakeries and people-watching.",
    t: "Best in the evening",
  },
  {
    id: "market",
    n: "City Market",
    c: "Food & Markets",
    x: 394,
    y: 179,
    lx: 10,
    a: "start",
    q: "Baguio City Market",
    d: "Fresh strawberries, vegetables, local coffee, woven goods and pasalubong.",
    t: "Go early",
  },
  {
    id: "botanical",
    n: "Botanical Garden",
    c: "Nature",
    x: 516,
    y: 181,
    lx: 0,
    a: "middle",
    ly: -14,
    q: "Baguio Botanical Garden",
    d: "Landscaped gardens with Igorot village replicas and shaded paths.",
    t: "1–2 hours",
  },
  {
    id: "wright",
    n: "Wright Park & The Mansion",
    c: "Views",
    x: 577,
    y: 171,
    lx: 0,
    a: "middle",
    ly: -14,
    q: "Wright Park, Baguio",
    d: "Famous for its pony rides and reflecting pool, facing the presidential summer residence.",
    t: "Photo stop",
  },
  {
    id: "mines",
    n: "Mines View Park",
    c: "Views",
    x: 682,
    y: 149,
    lx: -12,
    a: "end",
    q: "Mines View Park, Baguio",
    d: "A lookout over the Itogon mountains with souvenir stalls and local snacks.",
    t: "Sunset views",
  },
  {
    id: "johnhay",
    n: "Camp John Hay",
    c: "Nature",
    x: 543,
    y: 284,
    lx: 0,
    a: "middle",
    ly: 22,
    q: "Camp John Hay, Baguio",
    d: "Pine forest trails, the Cemetery of Negativism and upscale dining.",
    t: "Half day",
  },
  {
    id: "tamawan",
    n: "Tam-awan Village",
    c: "Culture",
    x: 213,
    y: 125,
    lx: 10,
    a: "start",
    q: "Tam-awan Village, Baguio",
    d: "A reconstructed Cordillera village with huts, art studios and a gallery.",
    t: "1–2 hours",
  },
  {
    id: "bencab",
    n: "BenCab Museum",
    c: "Culture",
    x: 52,
    y: 227,
    lx: 10,
    a: "start",
    ly: -12,
    q: "BenCab Museum, Asin Road, Baguio",
    d: "Contemporary Filipino art and Cordillera artifacts in a hillside setting, with a garden café.",
    t: "2 hours",
  },
];

const googleMapsDirections = "https://www.google.com/maps/dir/?api=1";
const svgNamespace = "http://www.w3.org/2000/svg";
let selectedPlaceId = null;

function $(id) {
  return document.getElementById(id);
}

function addOption(select, value, text) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  select.appendChild(option);
}

const fromSelect = $("from");
const toSelect = $("to");
addOption(fromSelect, "", "My current location");

places.forEach((place) => {
  addOption(fromSelect, place.id, place.n);
  addOption(toSelect, place.id, place.n);
});

function findPlace(id) {
  return places.find((place) => place.id === id);
}

function pickPlace(id) {
  const place = findPlace(id);
  if (!place) return;

  selectedPlaceId = id;
  toSelect.value = id;
  document.querySelectorAll(".mk").forEach((marker) => {
    marker.classList.toggle("on", marker.dataset.id === id);
  });
  $("info").innerHTML =
    `<b>${place.n}</b><br>${place.d}<br><em>${place.c} · ${place.t}</em>`;
}

const pins = $("pins");
places.forEach((place) => {
  const marker = document.createElementNS(svgNamespace, "g");
  marker.setAttribute("class", "mk");
  marker.dataset.id = place.id;
  marker.setAttribute("tabindex", "0");
  marker.setAttribute("role", "button");
  marker.setAttribute("aria-label", place.n);

  const circle = document.createElementNS(svgNamespace, "circle");
  circle.setAttribute("cx", place.x);
  circle.setAttribute("cy", place.y);
  circle.setAttribute("r", 8);

  const label = document.createElementNS(svgNamespace, "text");
  label.setAttribute("x", place.x + place.lx);
  label.setAttribute("y", place.y + (place.ly || 4));
  label.setAttribute("text-anchor", place.a);
  label.textContent = place.n;

  marker.append(circle, label);
  marker.addEventListener("click", () => pickPlace(place.id));
  marker.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pickPlace(place.id);
    }
  });
  pins.appendChild(marker);
});

function openDirections(fromId, toId, mode) {
  const destination = findPlace(toId);
  if (!destination) return;

  let url = `${googleMapsDirections}&destination=${encodeURIComponent(destination.q)}`;
  if (fromId) {
    const origin = findPlace(fromId);
    if (origin) url += `&origin=${encodeURIComponent(origin.q)}`;
  }
  url += `&travelmode=${mode === "two-wheeler" ? "two-wheeler" : mode}`;
  window.open(url, "_blank", "noopener");
}

$("go").addEventListener("click", () => {
  if (fromSelect.value === toSelect.value) {
    $("info").textContent = "Choose a different start and destination.";
    return;
  }
  openDirections(fromSelect.value, toSelect.value, $("mode").value);
});

pickPlace("burnham");

const categories = ["All", ...new Set(places.map((place) => place.c))];
let currentCategory = "All";

function renderPlaces() {
  const chips = $("chips");
  chips.replaceChildren();

  categories.forEach((category) => {
    const button = document.createElement("button");
    button.className = "chip";
    button.type = "button";
    button.textContent = category;
    button.setAttribute("aria-pressed", category === currentCategory);
    button.addEventListener("click", () => {
      currentCategory = category;
      renderPlaces();
    });
    chips.appendChild(button);
  });

  const cards = $("cards");
  cards.replaceChildren();
  places
    .filter((place) => currentCategory === "All" || place.c === currentCategory)
    .forEach((place) => {
      const card = document.createElement("article");
      card.className = "card";

      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = place.c;
      const heading = document.createElement("h3");
      heading.textContent = place.n;
      const description = document.createElement("p");
      description.textContent = place.d;
      const row = document.createElement("div");
      row.className = "row";
      const showButton = document.createElement("button");
      showButton.type = "button";
      showButton.textContent = "Show on map";
      showButton.addEventListener("click", () => {
        pickPlace(place.id);
        $("map").scrollIntoView();
      });
      const navigateLink = document.createElement("a");
      navigateLink.href = `${googleMapsDirections}&destination=${encodeURIComponent(place.q)}`;
      navigateLink.target = "_blank";
      navigateLink.rel = "noopener";
      navigateLink.textContent = "Navigate";
      row.append(showButton, navigateLink);
      card.append(tag, heading, description, row);
      cards.appendChild(card);
    });
}

renderPlaces();

const itinerary = [
  {
    title: "Day 1 · City centre",
    stops: [
      [
        "8:30 AM",
        "burnham",
        "Start with a morning stroll or pedal boat ride while the park is quiet.",
      ],
      [
        "10:30 AM",
        "market",
        "Sample strawberries and coffee, and shop for pasalubong.",
      ],
      [
        "12:30 PM",
        "session",
        "Lunch at a café or bakery along Baguio’s main street.",
      ],
      [
        "3:00 PM",
        "botanical",
        "An easy, shaded walk through the gardens and village replicas.",
      ],
    ],
  },
  {
    title: "Day 2 · Pines & viewpoints",
    stops: [
      ["9:00 AM", "johnhay", "Walk the pine trails and have a late brunch."],
      [
        "1:30 PM",
        "wright",
        "Pony rides, the reflecting pool and a photo of The Mansion gates.",
      ],
      [
        "4:30 PM",
        "mines",
        "Catch the afternoon light over the mountains and try local snacks.",
      ],
    ],
  },
  {
    title: "Day 3 · Art & culture",
    stops: [
      [
        "9:30 AM",
        "tamawan",
        "Explore the village huts, art studios and gallery.",
      ],
      [
        "11:30 AM",
        "bencab",
        "See the museum collections, then lunch at the garden café.",
      ],
      [
        "3:30 PM",
        "session",
        "A last walk for souvenirs and snacks before heading home.",
      ],
    ],
  },
];
let selectedDay = 0;

function renderItinerary() {
  const dayButtons = $("days");
  dayButtons.replaceChildren();
  itinerary.forEach((day, index) => {
    const button = document.createElement("button");
    button.className = "chip";
    button.type = "button";
    button.textContent = `Day ${index + 1}`;
    button.setAttribute("aria-pressed", index === selectedDay);
    button.addEventListener("click", () => {
      selectedDay = index;
      renderItinerary();
    });
    dayButtons.appendChild(button);
  });

  const day = itinerary[selectedDay];
  $("daytitle").textContent = day.title;
  const ids = day.stops.map((stop) => stop[1]);
  let routeUrl = `${googleMapsDirections}&origin=${encodeURIComponent(findPlace(ids[0]).q)}&destination=${encodeURIComponent(findPlace(ids[ids.length - 1]).q)}`;
  const waypoints = ids
    .slice(1, -1)
    .map((id) => findPlace(id).q)
    .join("|");
  if (waypoints) routeUrl += `&waypoints=${encodeURIComponent(waypoints)}`;
  $("fullroute").href = `${routeUrl}&travelmode=driving`;

  const timeline = $("tl");
  timeline.replaceChildren();
  day.stops.forEach(([time, id, description]) => {
    const place = findPlace(id);
    const item = document.createElement("li");
    const timeLabel = document.createElement("span");
    timeLabel.className = "time";
    timeLabel.textContent = time;
    const heading = document.createElement("h3");
    heading.textContent = place.n;
    const text = document.createElement("p");
    text.textContent = description;
    const row = document.createElement("div");
    row.className = "row";
    const showButton = document.createElement("button");
    showButton.type = "button";
    showButton.textContent = "Show on map";
    showButton.addEventListener("click", () => {
      pickPlace(place.id);
      $("map").scrollIntoView();
    });
    const navigateLink = document.createElement("a");
    navigateLink.href = `${googleMapsDirections}&destination=${encodeURIComponent(place.q)}`;
    navigateLink.target = "_blank";
    navigateLink.rel = "noopener";
    navigateLink.textContent = "Navigate";
    row.append(showButton, navigateLink);
    item.append(timeLabel, heading, text, row);
    timeline.appendChild(item);
  });
}

renderItinerary();

const jeepneyRouteAreas = [
  {
    destination: "Aurora Hill & Trancoville",
    area: "North Baguio",
    query: "Baguio jeepney terminal Aurora Hill Trancoville",
  },
  {
    destination: "Bakakeng & San Carlos Heights",
    area: "South Baguio",
    query: "Baguio jeepney terminal Bakakeng San Carlos Heights",
  },
  {
    destination: "Camp 7, Loakan & PMA",
    area: "Southwest Baguio",
    query: "Baguio jeepney terminal Camp 7 Loakan PMA",
  },
  {
    destination: "Irisan & Asin Road",
    area: "West Baguio",
    query: "Baguio jeepney terminal Irisan Asin Road",
  },
  {
    destination: "La Trinidad & Pico",
    area: "North of the city",
    query: "Baguio jeepney terminal La Trinidad Pico",
  },
  {
    destination: "Mines View & Pacdal",
    area: "East Baguio",
    query: "Baguio jeepney terminal Mines View Pacdal",
  },
  {
    destination: "Guisad & Long-long",
    area: "North Baguio",
    query: "Baguio jeepney terminal Guisad Long-long",
  },
];

function renderJeepneyRoutes(searchText) {
  const routeList = $("jeepney-routes");
  const search = searchText.trim().toLowerCase();
  const matches = jeepneyRouteAreas.filter((route) =>
    `${route.destination} ${route.area}`.toLowerCase().includes(search),
  );
  routeList.replaceChildren();

  matches.forEach((route) => {
    const card = document.createElement("article");
    card.className = "card route-card";
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = route.area;
    const heading = document.createElement("h3");
    heading.textContent = route.destination;
    const description = document.createElement("p");
    description.textContent =
      "Check the jeepney destination board and confirm the boarding point locally.";
    const row = document.createElement("div");
    row.className = "row";
    const mapLink = document.createElement("a");
    mapLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(route.query)}`;
    mapLink.target = "_blank";
    mapLink.rel = "noopener noreferrer";
    mapLink.textContent = "Find terminal";
    row.appendChild(mapLink);
    card.append(tag, heading, description, row);
    routeList.appendChild(card);
  });

  $("route-empty").hidden = matches.length > 0;
}

$("route-search").addEventListener("input", (event) => {
  renderJeepneyRoutes(event.currentTarget.value);
});
renderJeepneyRoutes("");

function renderEditorialNews() {
  const newsList = $("news-list");
  const newsCount = $("news-count");
  const newsDate = $("news-today");
  newsDate.textContent = new Intl.DateTimeFormat("en-PH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());

  let updates;
  try {
    updates = JSON.parse($("editorial-news-data").textContent);
  } catch (error) {
    newsCount.textContent = "FEED ERROR";
    newsList.textContent =
      "The admin news feed could not be read. Please check its JSON format.";
    console.error("Could not parse editorial news data.", error);
    return;
  }

  if (!Array.isArray(updates)) {
    newsCount.textContent = "FEED ERROR";
    newsList.textContent = "The admin news feed must be a JSON list.";
    console.error("Editorial news data must be an array.");
    return;
  }

  const validUpdates = updates
    .filter((update) => {
      if (!update || typeof update !== "object") {
        console.error("Skipped an editorial update that is not an object.");
        return false;
      }

      let url;
      try {
        url = new URL(update.url, window.location.href);
      } catch (error) {
        console.error(
          "Skipped an editorial update with an invalid URL.",
          error,
        );
        return false;
      }

      const valid =
        typeof update.title === "string" &&
        typeof update.summary === "string" &&
        typeof update.category === "string" &&
        typeof update.date === "string" &&
        !Number.isNaN(Date.parse(update.date)) &&
        typeof update.url === "string" &&
        url.protocol === "https:";
      if (!valid)
        console.error(
          "Skipped an editorial update with missing fields or a non-HTTPS link.",
        );
      return valid;
    })
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  newsCount.textContent = `${validUpdates.length} ${validUpdates.length === 1 ? "UPDATE" : "UPDATES"}`;
  newsList.replaceChildren();

  if (!validUpdates.length) {
    const empty = document.createElement("p");
    empty.className = "news-empty";
    empty.textContent = updates.length
      ? "No valid updates to display yet. Check the admin news entries."
      : "No admin updates have been posted yet. Check the live headline and official city links.";
    newsList.appendChild(empty);
    return;
  }

  validUpdates.forEach((update, index) => {
    const article = document.createElement("article");
    article.className = `news-story${index === 0 ? " news-story-featured" : ""}`;
    const meta = document.createElement("div");
    meta.className = "news-story-meta";
    const category = document.createElement("span");
    category.textContent = update.category;
    const time = document.createElement("time");
    const published = new Date(update.date);
    time.dateTime = published.toISOString();
    time.textContent = new Intl.DateTimeFormat("en-PH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(published);
    meta.append(category, time);

    const heading = document.createElement("h3");
    const link = document.createElement("a");
    link.href = update.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = update.title;
    heading.appendChild(link);

    const summary = document.createElement("p");
    summary.textContent = update.summary;
    article.append(meta, heading, summary);
    newsList.appendChild(article);
  });
}

renderEditorialNews();

const weatherUrl =
  "https://api.open-meteo.com/v1/forecast?latitude=16.4023&longitude=120.5960&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=Asia%2FManila";

function describeWeather(code) {
  if (code === 0) return ["Clear sky", "☀️"];
  if (code <= 2) return ["Mostly clear", "🌤️"];
  if (code === 3) return ["Overcast", "☁️"];
  if (code === 45 || code === 48) return ["Foggy", "🌫️"];
  if (code >= 51 && code <= 57) return ["Drizzle", "🌦️"];
  if (code >= 61 && code <= 67) return ["Rain", "🌧️"];
  if (code >= 71 && code <= 77) return ["Snow", "🌨️"];
  if (code >= 80 && code <= 82) return ["Rain showers", "🌦️"];
  if (code >= 85 && code <= 86) return ["Snow showers", "🌨️"];
  if (code >= 95) return ["Thunderstorm", "⛈️"];
  return ["Current conditions", "⛅"];
}

async function loadBaguioWeather() {
  try {
    const response = await fetch(weatherUrl);
    if (!response.ok) throw new Error("Weather request failed");
    const data = await response.json();
    const current = data.current;
    if (!current) throw new Error("No current weather data");

    const [condition, icon] = describeWeather(current.weather_code);
    $("weather-temp").textContent = `${Math.round(current.temperature_2m)} °C`;
    $("weather-condition").textContent = condition;
    $("weather-icon").textContent = icon;
    $("weather-feels").textContent =
      `${Math.round(current.apparent_temperature)} °C`;
    $("weather-humidity").textContent =
      `${Math.round(current.relative_humidity_2m)}%`;
    $("weather-wind").textContent =
      `${Math.round(current.wind_speed_10m)} km/h`;

    const updated = new Date(current.time);
    $("weather-updated").textContent =
      `Updated ${updated.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" })} · Manila time`;
  } catch (error) {
    $("weather-temp").textContent = "Unavailable";
    $("weather-condition").textContent = "Could not load live weather";
    $("weather-icon").textContent = "—";
    $("weather-updated").textContent = "Please check your connection";
  }
}

loadBaguioWeather();
setInterval(loadBaguioWeather, 15 * 60 * 1000);

const chatFab = $("chat-fab");
const chatWidget = $("gemini-chat");
const chatHeader = $("chat-header");
const chatMessages = $("chat-messages");
const chatForm = $("chat-form");
const chatInput = $("chat-input");
const chatHistory = [];

function setChatKey() {
  const key = window.prompt(
    "Enter your Gemini API key. It is kept only for this browser tab session:",
  );
  if (key && key.trim()) {
    sessionStorage.setItem("gemini_api_key", key.trim());
    return true;
  }
  return false;
}

function getChatKey() {
  return sessionStorage.getItem("gemini_api_key") || "";
}

function openChat() {
  chatWidget.hidden = false;
  chatFab.hidden = true;
  chatFab.setAttribute("aria-expanded", "true");
  chatInput.focus();
}

chatFab.addEventListener("click", openChat);
$("chat-close").addEventListener("click", () => {
  chatWidget.hidden = true;
  chatFab.hidden = false;
  chatFab.setAttribute("aria-expanded", "false");
});
$("chat-minimize").addEventListener("click", () => {
  chatWidget.hidden = true;
  chatFab.hidden = false;
  chatFab.setAttribute("aria-expanded", "false");
});
$("chat-settings").addEventListener("click", setChatKey);

function appendChatMessage(text, role) {
  const message = document.createElement("div");
  message.className = `chat-message ${role}`;
  message.textContent = text;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return message;
}

async function askGemini(promptText) {
  let apiKey = getChatKey();
  if (!apiKey) {
    if (!setChatKey()) {
      appendChatMessage(
        "A Gemini API key is required. Use the settings button to add it.",
        "bot",
      );
      return;
    }
    apiKey = getChatKey();
  }

  const loading = appendChatMessage("Thinking…", "loading");
  const weatherContext = [
    $("weather-temp").textContent,
    $("weather-condition").textContent,
    $("weather-humidity").textContent,
    $("weather-wind").textContent,
  ].join(" · ");
  const systemInstruction = `You are a helpful travel assistant for Baguio City, Philippines only. Focus answers on Baguio attractions, food, transport, itinerary, weather, culture, and practical planning. If asked about places outside Baguio, briefly redirect to Baguio unless the question is needed for travel from Manila. Live weather context from this website: ${weatherContext}.`;

  chatHistory.push({ role: "user", parts: [{ text: promptText }] });
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents: chatHistory,
          generationConfig: { temperature: 0.7, maxOutputTokens: 700 },
        }),
      },
    );
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error?.message || "Gemini request failed");
    const reply = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join(" ")
      .trim();
    if (!reply) throw new Error("Gemini returned no answer");

    loading.remove();
    appendChatMessage(reply, "bot");
    chatHistory.push({ role: "model", parts: [{ text: reply }] });
  } catch (error) {
    loading.remove();
    chatHistory.pop();
    appendChatMessage(
      `Sorry, I couldn’t connect to Gemini. ${error.message}`,
      "bot",
    );
  }
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  appendChatMessage(text, "user");
  chatInput.value = "";
  const submitButton = chatForm.querySelector("button[type='submit']");
  submitButton.disabled = true;
  askGemini(text).finally(() => {
    submitButton.disabled = false;
  });
});

let dragOffsetX = 0;
let dragOffsetY = 0;
let dragging = false;

chatHeader.addEventListener("pointerdown", (event) => {
  if (event.target.closest("button")) return;
  dragging = true;
  const widgetRect = chatWidget.getBoundingClientRect();
  dragOffsetX = event.clientX - widgetRect.left;
  dragOffsetY = event.clientY - widgetRect.top;
  chatHeader.setPointerCapture(event.pointerId);
});

chatHeader.addEventListener("pointermove", (event) => {
  if (!dragging) return;
  const rect = chatWidget.getBoundingClientRect();
  let left = event.clientX - dragOffsetX;
  let top = event.clientY - dragOffsetY;
  left = Math.max(8, Math.min(window.innerWidth - rect.width - 8, left));
  top = Math.max(8, Math.min(window.innerHeight - rect.height - 8, top));
  chatWidget.style.right = "auto";
  chatWidget.style.bottom = "auto";
  chatWidget.style.left = `${left}px`;
  chatWidget.style.top = `${top}px`;
});

chatHeader.addEventListener("pointerup", (event) => {
  dragging = false;
  if (chatHeader.hasPointerCapture(event.pointerId))
    chatHeader.releasePointerCapture(event.pointerId);
});

const authOverlay = $("auth-overlay");
const authDialog = authOverlay.querySelector(".auth-dialog");
const authForm = $("auth-form");
const authMessage = $("auth-message");
const authSms = $("auth-sms");
const authSwitch = $("auth-switch");
const authSwitchButton = authSwitch.querySelector("button");
let authMode = "login";
let authReturnFocus = null;

function setAuthMessage(message) {
  authMessage.textContent = message;
}

function setAuthMode(mode) {
  authMode = mode;
  const isSignup = mode === "signup";
  if (isSignup && !authDialog.classList.contains("is-signup")) {
    authDialog.style.setProperty(
      "--auth-login-height",
      `${authDialog.getBoundingClientRect().height}px`,
    );
  }
  authDialog.classList.toggle("is-signup", isSignup);
  $("login-tab").setAttribute("aria-selected", String(!isSignup));
  $("signup-tab").setAttribute("aria-selected", String(isSignup));
  $("auth-name-wrap").hidden = !isSignup;
  $("auth-terms-wrap").hidden = !isSignup;
  $("auth-password").autocomplete = isSignup
    ? "new-password"
    : "current-password";
  $("auth-title").textContent = isSignup
    ? "Create your account"
    : "Welcome back";
  $("auth-subtitle").textContent = isSignup
    ? "Join us and start planning your Baguio trip."
    : "Log in to continue planning your visit.";
  $("auth-submit").textContent = isSignup ? "Create account" : "Log in";
  authSwitch.firstChild.textContent = isSignup
    ? "Already have an account? "
    : "New to The Baguio Guide? ";
  authSwitchButton.textContent = isSignup ? "Log in" : "Create an account";
  authSwitchButton.dataset.authMode = isSignup ? "login" : "signup";
  setAuthMessage("");
}

function showSmsOptions(show) {
  authSms.hidden = !show;
  $("auth-tabs").hidden = show;
  $("auth-providers").hidden = show;
  document.querySelector(".auth-divider").hidden = show;
  authForm.hidden = show;
  authSwitch.hidden = show;
  if (show) {
    $("sms-message").textContent =
      "SMS verification needs to be connected before you can sign in.";
    $("auth-phone").focus();
  }
}

function openAuth(mode) {
  authReturnFocus = document.activeElement;
  showSmsOptions(false);
  authOverlay.hidden = false;
  if (mode === "signup") setAuthMode("login");
  setAuthMode(mode);
  $("auth-email").focus();
}

function closeAuth() {
  authOverlay.hidden = true;
  showSmsOptions(false);
  if (authReturnFocus && typeof authReturnFocus.focus === "function")
    authReturnFocus.focus();
}

$("open-login").addEventListener("click", () => openAuth("login"));
$("open-signup").addEventListener("click", () => openAuth("signup"));
$("auth-close").addEventListener("click", closeAuth);
$("login-tab").addEventListener("click", () => setAuthMode("login"));
$("signup-tab").addEventListener("click", () => setAuthMode("signup"));
$("sms-back").addEventListener("click", () => showSmsOptions(false));
$("sms-continue").addEventListener("click", () => {
  $("sms-message").textContent =
    "SMS sign-in is unavailable until an SMS verification service is connected.";
});

authSwitch.addEventListener("click", (event) => {
  const button = event.target.closest("[data-auth-mode]");
  if (button) setAuthMode(button.dataset.authMode);
});

authOverlay.addEventListener("click", (event) => {
  if (event.target === authOverlay) closeAuth();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !authOverlay.hidden) closeAuth();
});

document.querySelectorAll(".provider-button").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.provider === "sms") {
      showSmsOptions(true);
      return;
    }
    const provider =
      button.dataset.provider === "google" ? "Google / Gmail" : "Facebook";
    setAuthMessage(
      `${provider} sign-in needs to be connected to an authentication provider.`,
    );
  });
});

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("auth-name").value.trim();
  const email = $("auth-email").value.trim();
  const password = $("auth-password").value;
  const isSignup = authMode === "signup";

  if (isSignup && !name) {
    setAuthMessage("Please enter your name.");
    $("auth-name").focus();
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setAuthMessage("Please enter a valid email address.");
    $("auth-email").focus();
    return;
  }
  if (!password || (isSignup && password.length < 8)) {
    setAuthMessage(
      isSignup
        ? "Use a password with at least 8 characters."
        : "Please enter your password.",
    );
    $("auth-password").focus();
    return;
  }
  if (isSignup && !$("auth-terms").checked) {
    setAuthMessage("Please accept the Terms and Privacy Policy.");
    $("auth-terms").focus();
    return;
  }

  setAuthMessage(
    "Email sign-in is not connected yet. Connect an account service to enable it.",
  );
});
