const places = [
  {
    id: "burnham",
    n: "Burnham Park",
    c: "Nature",
    q: "Burnham Park, Baguio",
    coordinates: [16.4080101, 120.5959849],
    d: "The city’s central park, with a small lake for pedal boats, bike rentals and open lawns.",
    t: "Free entry",
    images: ["Burnham Park.jpg", "Burnham Park 2.jpg"],
  },
  {
    id: "session",
    n: "Session Road",
    c: "Food & Markets",
    q: "Session Road, Baguio",
    coordinates: [16.4125044, 120.5975059],
    d: "Baguio’s main street for cafés, bookshops, bakeries and people-watching.",
    t: "Best in the evening",
    images: ["Session Road.jpg", "Night Market.jpg"],
  },
  {
    id: "market",
    n: "City Market",
    c: "Food & Markets",
    q: "Baguio City Market",
    coordinates: [16.4150735, 120.595043],
    d: "Fresh strawberries, vegetables, local coffee, woven goods and pasalubong.",
    t: "Go early",
    images: ["City Market.jpg"],
  },
  {
    id: "botanical",
    n: "Botanical Garden",
    c: "Nature",
    q: "Baguio Botanical Garden",
    coordinates: [16.414116, 120.6137807],
    d: "Landscaped gardens with Igorot village replicas and shaded paths.",
    t: "1–2 hours",
    images: ["Botanical Garden.jpg", "Botanical.jpg"],
  },
  {
    id: "wright",
    n: "Wright Park & The Mansion",
    c: "Views",
    q: "Wright Park, Baguio",
    coordinates: [16.4151386, 120.6185897],
    d: "Famous for its pony rides and reflecting pool, facing the presidential summer residence.",
    t: "Photo stop",
    images: ["The Mansion.jpg"],
  },
  {
    id: "mines",
    n: "Mines View Park",
    c: "Views",
    q: "Mines View Park, Baguio",
    coordinates: [16.4197006, 120.6274987],
    d: "A lookout over the Itogon mountains with souvenir stalls and local snacks.",
    t: "Sunset views",
    images: ["Minesview.jpg", "BG view.jpg"],
  },
  {
    id: "johnhay",
    n: "Camp John Hay",
    c: "Nature",
    q: "Camp John Hay, Baguio",
    coordinates: [16.3994067, 120.6156993],
    d: "Pine forest trails, the Cemetery of Negativism and upscale dining.",
    t: "Half day",
    images: ["Camp John Hay.jpg", "Camp John Hay 2.jpg"],
  },
  {
    id: "tamawan",
    n: "Tam-awan Village",
    c: "Culture",
    q: "Tam-awan Village, Baguio",
    coordinates: [16.4299561, 120.5769083],
    d: "A reconstructed Cordillera village with huts, art studios and a gallery.",
    t: "1–2 hours",
    images: ["Tan-awan.jpg"],
  },
  {
    id: "bencab",
    n: "BenCab Museum",
    c: "Culture",
    q: "BenCab Museum, Asin Road, Baguio",
    coordinates: [16.4105716, 120.5502959],
    d: "Contemporary Filipino art and Cordillera artifacts in a hillside setting, with a garden café.",
    t: "2 hours",
    images: ["Ben Cab Museum.jpg", "Ben Cab Museum 1.jpg", "Ben cab Museum 2.jpg"],
  },
];

const googleMapsDirections = "https://www.google.com/maps/dir/?api=1";
const galleryTimers = new Set();
const prefersReducedMotion =
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const photoLightbox = document.createElement("dialog");
const photoLightboxContent = document.createElement("div");
const photoLightboxFrame = document.createElement("div");
const photoLightboxImage = document.createElement("img");
const photoLightboxPrevious = document.createElement("button");
const photoLightboxNext = document.createElement("button");
const photoLightboxDots = document.createElement("div");
const photoLightboxDetails = document.createElement("div");
const photoLightboxTitle = document.createElement("h2");
const photoLightboxCategory = document.createElement("span");
const photoLightboxDescription = document.createElement("p");
const photoLightboxTip = document.createElement("p");
const photoLightboxActions = document.createElement("div");
const photoLightboxMapButton = document.createElement("button");
const photoLightboxNavigateLink = document.createElement("a");
const closePhotoLightbox = document.createElement("button");
let photoLightboxTrigger = null;
let photoLightboxReturnScroll = { left: 0, top: 0 };
let photoLightboxPlace = null;
let photoLightboxScrollToMap = false;
let photoLightboxItems = [];
let photoLightboxIndex = 0;
let photoLightboxDotButtons = [];
let lightboxTouchStartX = null;

photoLightbox.className = "photo-lightbox";
photoLightbox.setAttribute("aria-labelledby", "photo-lightbox-title");
photoLightboxContent.className = "photo-lightbox-content";
photoLightboxFrame.className = "photo-lightbox-frame";
photoLightboxImage.className = "photo-lightbox-image";
photoLightboxImage.draggable = false;
photoLightboxPrevious.className = "photo-lightbox-arrow previous";
photoLightboxPrevious.type = "button";
photoLightboxPrevious.setAttribute("aria-label", "Previous photo");
photoLightboxPrevious.textContent = "‹";
photoLightboxNext.className = "photo-lightbox-arrow next";
photoLightboxNext.type = "button";
photoLightboxNext.setAttribute("aria-label", "Next photo");
photoLightboxNext.textContent = "›";
photoLightboxDots.className = "photo-lightbox-dots";
photoLightboxDots.setAttribute("role", "group");
photoLightboxDots.setAttribute("aria-label", "Photo navigation");
photoLightboxFrame.append(
  photoLightboxImage,
  photoLightboxPrevious,
  photoLightboxNext,
  photoLightboxDots,
);
photoLightboxDetails.className = "photo-lightbox-details";
photoLightboxTitle.className = "photo-lightbox-title";
photoLightboxTitle.id = "photo-lightbox-title";
photoLightboxCategory.className = "photo-lightbox-category";
photoLightboxDescription.className = "photo-lightbox-description";
photoLightboxTip.className = "photo-lightbox-tip";
photoLightboxActions.className = "photo-lightbox-actions";
photoLightboxMapButton.className = "photo-lightbox-map";
photoLightboxMapButton.type = "button";
photoLightboxMapButton.textContent = "Show on map";
photoLightboxNavigateLink.className = "photo-lightbox-navigate";
photoLightboxNavigateLink.target = "_blank";
photoLightboxNavigateLink.rel = "noopener";
photoLightboxNavigateLink.textContent = "Navigate";
photoLightboxActions.append(photoLightboxMapButton, photoLightboxNavigateLink);
photoLightboxDetails.append(
  photoLightboxTitle,
  photoLightboxCategory,
  photoLightboxDescription,
  photoLightboxTip,
  photoLightboxActions,
);
photoLightboxContent.append(photoLightboxFrame, photoLightboxDetails);
closePhotoLightbox.className = "photo-lightbox-close";
closePhotoLightbox.type = "button";
closePhotoLightbox.setAttribute("aria-label", "Close photos");
closePhotoLightbox.textContent = "×";
photoLightbox.append(closePhotoLightbox, photoLightboxContent);
document.body.appendChild(photoLightbox);

function showLightboxPhoto(index) {
  if (!photoLightboxItems.length) return;
  photoLightboxIndex =
    (index + photoLightboxItems.length) % photoLightboxItems.length;
  const item = photoLightboxItems[photoLightboxIndex];
  photoLightboxImage.src = item.src;
  photoLightboxImage.alt = item.alt;
  photoLightboxImage.animate([{ opacity: 0.45 }, { opacity: 1 }], {
    duration: 500,
    easing: "ease-in-out",
  });
  photoLightboxDotButtons.forEach((dot, dotIndex) => {
    dot.setAttribute("aria-pressed", String(dotIndex === photoLightboxIndex));
  });
  const multiplePhotos = photoLightboxItems.length > 1;
  photoLightboxPrevious.disabled = !multiplePhotos;
  photoLightboxNext.disabled = !multiplePhotos;
}

function setLightboxPhotos(place, items, currentIndex) {
  photoLightboxItems = items;
  photoLightboxIndex = currentIndex;
  photoLightboxPlace = place;
  photoLightboxTitle.textContent = place.n;
  photoLightboxCategory.textContent = place.c;
  photoLightboxDescription.textContent = place.d;
  photoLightboxTip.textContent = place.t;
  const isPlace = Boolean(place.id && place.q);
  photoLightboxActions.hidden = !isPlace;
  if (isPlace) {
    photoLightboxNavigateLink.href = `${googleMapsDirections}&destination=${encodeURIComponent(place.q)}`;
  }
  photoLightboxDots.replaceChildren();
  photoLightboxDotButtons = items.map((_, index) => {
    const dot = document.createElement("button");
    dot.className = "photo-lightbox-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Show photo ${index + 1} of ${place.n}`);
    dot.addEventListener("click", () => showLightboxPhoto(index));
    photoLightboxDots.appendChild(dot);
    return dot;
  });
  showLightboxPhoto(currentIndex);
}

function openGenericPhoto(image) {
  const figure = image.closest("figure");
  const caption = figure?.querySelector("figcaption");
  const title = caption?.textContent.trim() || image.alt || "Baguio photo";
  const photoInfo = {
    n: title,
    c: "Baguio Guide",
    d: image.alt || title,
    t: "View photo",
  };
  setLightboxPhotos(photoInfo, [
    { src: image.currentSrc || image.src, alt: image.alt },
  ], 0);

  if (typeof photoLightbox.showModal === "function") {
    photoLightboxTrigger = image;
    photoLightboxReturnScroll = {
      left: window.scrollX,
      top: window.scrollY,
    };
    image.focus({ preventScroll: true });
    photoLightbox.showModal();
  } else {
    window.open(image.currentSrc || image.src, "_blank", "noopener");
  }
}

document
  .querySelectorAll(".product-photo, .product-photo-slide img")
  .forEach((image) => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", `View full-size photo: ${image.alt}`);
    image.classList.add("interactive-photo");
    image.addEventListener("click", () => openGenericPhoto(image));
    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openGenericPhoto(image);
      }
    });

    if (!prefersReducedMotion) {
      image.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        const bounds = image.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
        const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
        image.style.setProperty("--photo-x", `${(x * 5).toFixed(2)}px`);
        image.style.setProperty("--photo-y", `${(y * 5).toFixed(2)}px`);
        image.style.setProperty("--photo-rotate-x", `${(-y * 2).toFixed(2)}deg`);
        image.style.setProperty("--photo-rotate-y", `${(x * 2).toFixed(2)}deg`);
      });
      image.addEventListener("pointerleave", () => {
        image.style.setProperty("--photo-x", "0px");
        image.style.setProperty("--photo-y", "0px");
        image.style.setProperty("--photo-rotate-x", "0deg");
        image.style.setProperty("--photo-rotate-y", "0deg");
      });
    }
  });

closePhotoLightbox.addEventListener("click", () => photoLightbox.close());
photoLightboxPrevious.addEventListener("click", () =>
  showLightboxPhoto(photoLightboxIndex - 1),
);
photoLightboxNext.addEventListener("click", () =>
  showLightboxPhoto(photoLightboxIndex + 1),
);
photoLightboxMapButton.addEventListener("click", () => {
  if (!photoLightboxPlace) return;
  pickPlace(photoLightboxPlace.id);
  photoLightboxScrollToMap = true;
  photoLightbox.close();
});
photoLightboxFrame.addEventListener("pointerdown", (event) => {
  lightboxTouchStartX =
    event.pointerType === "touch" || event.pointerType === "pen"
      ? event.clientX
      : null;
});
photoLightboxFrame.addEventListener("pointerup", (event) => {
  if (lightboxTouchStartX === null) return;
  const swipeDistance = event.clientX - lightboxTouchStartX;
  lightboxTouchStartX = null;
  if (Math.abs(swipeDistance) >= 45) {
    showLightboxPhoto(photoLightboxIndex + (swipeDistance < 0 ? 1 : -1));
  }
});
photoLightboxFrame.addEventListener("pointercancel", () => {
  lightboxTouchStartX = null;
});
photoLightbox.addEventListener("click", (event) => {
  if (event.target === photoLightbox) photoLightbox.close();
});
document.addEventListener("keydown", (event) => {
  if (photoLightbox.open && event.key === "Escape") {
    event.preventDefault();
    photoLightbox.close();
  }
});
photoLightbox.addEventListener("close", () => {
  if (photoLightboxTrigger && photoLightboxTrigger.isConnected) {
    photoLightboxTrigger.focus({ preventScroll: true });
  }
  if (photoLightboxScrollToMap) {
    photoLightboxScrollToMap = false;
    $("map").scrollIntoView();
  } else {
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(photoLightboxReturnScroll.left, photoLightboxReturnScroll.top);
    root.style.scrollBehavior = previousScrollBehavior;
  }
  photoLightboxTrigger = null;
  photoLightboxPlace = null;
});

function $(id) {
  return document.getElementById(id);
}

const themeToggle = $("theme-toggle");
const themeStorageKey = "baguio-guide-theme";
const storedTheme = window.localStorage.getItem(themeStorageKey);
const systemColorScheme = window.matchMedia("(prefers-color-scheme: dark)");
const rootElement = document.documentElement;

if (storedTheme === "light" || storedTheme === "dark") {
  rootElement.dataset.theme = storedTheme;
}

function currentTheme() {
  return (
    rootElement.dataset.theme || (systemColorScheme.matches ? "dark" : "light")
  );
}

function syncThemeToggle() {
  const isDark = currentTheme() === "dark";
  themeToggle.setAttribute("aria-checked", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode",
  );
}

themeToggle.addEventListener("click", () => {
  const nextTheme = currentTheme() === "dark" ? "light" : "dark";
  rootElement.dataset.theme = nextTheme;
  window.localStorage.setItem(themeStorageKey, nextTheme);
  syncThemeToggle();
});
syncThemeToggle();

if (storedTheme !== "light" && storedTheme !== "dark") {
  systemColorScheme.addEventListener("change", syncThemeToggle);
}

const heroShowcase = document.querySelector(".hero-showcase");
if (heroShowcase && !prefersReducedMotion) {
  let heroFrame = 0;

  heroShowcase.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const bounds = heroShowcase.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;

    if (heroFrame) cancelAnimationFrame(heroFrame);
    heroFrame = requestAnimationFrame(() => {
      heroShowcase.style.setProperty("--hero-x", `${(x * 8).toFixed(2)}px`);
      heroShowcase.style.setProperty("--hero-y", `${(y * 8).toFixed(2)}px`);
    });
  });

  heroShowcase.addEventListener("pointerleave", () => {
    if (heroFrame) cancelAnimationFrame(heroFrame);
    heroFrame = requestAnimationFrame(() => {
      heroShowcase.style.setProperty("--hero-x", "0px");
      heroShowcase.style.setProperty("--hero-y", "0px");
    });
  });
}

document.querySelectorAll(".plan-card").forEach((card) => {
  card.addEventListener("toggle", () => {
    if (!card.open) return;
    document.querySelectorAll(".plan-card[open]").forEach((openCard) => {
      if (openCard !== card) openCard.open = false;
    });
  });
});

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealTargets = document.querySelectorAll(
    "h1, h2, h3, p, a:not(.logo), button, summary, .logo-copy",
  );
  const scrollRevealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );

  revealTargets.forEach((element) => {
    element.classList.add("scroll-reveal");
    scrollRevealObserver.observe(element);
  });
  document.documentElement.classList.add("motion-ready");
}

function addOption(select, value, text) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  select.appendChild(option);
}

const fromSelect = $("from");
const toSelect = $("to");
const locationStatus = $("location-status");
const locateMeButton = $("locate-me");
const findParkingButton = $("find-parking");
const parkingNav = $("parking-nav");
const mapCategoryButtons = [...document.querySelectorAll("[data-map-category]")];
const mapViewTitle = $("map-view-title");
const mapViewStatus = $("map-view-status");
const currentLocationOption = "current-location";
let currentLocation = null;
const mapElement = $("interactive-map");
const mapAvailable = Boolean(window.L && mapElement);
const map = mapAvailable
  ? L.map(mapElement, {
      zoomControl: false,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      touchZoom: true,
      boxZoom: false,
      keyboard: false,
    }).setView([16.409, 120.598], 13)
  : null;
const mapPlacePanel = document.createElement("aside");
mapPlacePanel.className = "map-place-panel";
mapPlacePanel.setAttribute("role", "dialog");
mapPlacePanel.setAttribute("aria-modal", "false");
mapPlacePanel.setAttribute("aria-labelledby", "map-place-panel-title");
mapPlacePanel.hidden = true;
const mapPlacePanelHeader = document.createElement("div");
mapPlacePanelHeader.className = "map-place-panel-header";
const mapPlacePanelTitle = document.createElement("strong");
mapPlacePanelTitle.id = "map-place-panel-title";
const mapPlacePanelClose = document.createElement("button");
mapPlacePanelClose.className = "map-place-panel-close";
mapPlacePanelClose.type = "button";
mapPlacePanelClose.setAttribute("aria-label", "Close map details");
mapPlacePanelClose.textContent = "×";
const mapPlacePanelContent = document.createElement("div");
mapPlacePanelContent.className = "map-place-panel-content";
mapPlacePanelHeader.append(mapPlacePanelTitle, mapPlacePanelClose);
mapPlacePanel.append(mapPlacePanelHeader, mapPlacePanelContent);
if (map) $("mapbox").appendChild(mapPlacePanel);

let mapPlacePanelTrigger = null;

function openMapPlacePanel(title, content, marker) {
  mapPlacePanelTitle.textContent = title;
  mapPlacePanelContent.replaceChildren(content);
  mapPlacePanelContent.scrollTop = 0;
  mapPlacePanel.hidden = false;
  mapPlacePanelTrigger = marker;
  mapPlacePanelClose.focus({ preventScroll: true });
}

function closeMapPlacePanel(restoreFocus) {
  if (restoreFocus === undefined) restoreFocus = true;
  mapPlacePanel.hidden = true;
  mapPlacePanelContent.replaceChildren();
  const markerElement =
    mapPlacePanelTrigger && mapPlacePanelTrigger.getElement();
  mapPlacePanelTrigger = null;
  if (restoreFocus && markerElement && markerElement.isConnected) {
    markerElement.focus({ preventScroll: true });
  }
}

mapPlacePanelClose.addEventListener("click", () => closeMapPlacePanel());
window.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    !mapPlacePanel.hidden &&
    !photoLightbox.open
  ) {
    closeMapPlacePanel();
  }
});
const mapTiles = map
  ? L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      {
      maxZoom: 19,
        attribution:
          'Tiles: <a href="https://goto.arcgisonline.com/maps/World_Street_Map">Esri World Street Map</a>; Sources: Esri, HERE, Garmin, USGS, Intermap, INCREMENT P, NRCan, Esri Japan, METI, Esri China (Hong Kong), Esri Korea, Esri (Thailand), NGCC, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, and the GIS User Community',
      },
    ).addTo(map)
  : null;
function makeZoomButton(direction, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.title = `Zoom ${direction > 0 ? "in" : "out"}`;
  button.setAttribute("aria-label", button.title);

  function zoomStep() {
    const zoom = map.getZoom();
    if (direction > 0 && zoom >= map.getMaxZoom()) return;
    if (direction < 0 && zoom <= map.getMinZoom()) return;
    map.stop();
    map.setZoom(zoom + direction);
  }

  button.addEventListener("click", zoomStep);
  return button;
}

if (map) {
  const zoomControl = L.control({ position: "topleft" });
  zoomControl.onAdd = () => {
    const container = L.DomUtil.create(
      "div",
      "leaflet-bar leaflet-control map-zoom-control",
    );
    container.append(
      makeZoomButton(1, "+"),
      makeZoomButton(-1, "−"),
    );
    L.DomEvent.disableClickPropagation(container);
    L.DomEvent.disableScrollPropagation(container);
    return container;
  };
  zoomControl.addTo(map);
}
if (map) {
  if ("ResizeObserver" in window) {
    const mapResizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ pan: false });
    });
    mapResizeObserver.observe(mapElement);
  } else {
    window.addEventListener("resize", () => {
      map.invalidateSize({ pan: false });
    });
  }
}
const routeLineLayer = map ? L.layerGroup().addTo(map) : null;
const routeEndpointLayer = map ? L.layerGroup().addTo(map) : null;
const itineraryLayer = map ? L.layerGroup().addTo(map) : null;
const itineraryRouteLayer = map ? L.layerGroup().addTo(map) : null;
const itinerarySelectedRouteLayer = map ? L.layerGroup().addTo(map) : null;
let routeSignature = "";
let routeRequestId = 0;
let routeRequestController = null;
let itineraryRequestId = 0;
let itineraryRouteController = null;
let itineraryStopRoutes = [];
let itineraryRouteReady = false;
let itineraryRouteFailed = false;
let selectedItineraryStopIndex = null;
let currentRouteMessage = "";

addOption(fromSelect, "", "Choose a starting point");
addOption(fromSelect, currentLocationOption, "My current location");

places.forEach((place) => {
  addOption(fromSelect, place.id, place.n);
  addOption(toSelect, place.id, place.n);
});
fromSelect.value = places[0].id;
toSelect.value = "mines";

function findPlace(id) {
  return places.find((place) => place.id === id);
}

const mapSearchCategories = {
  parking: {
    label: "Parking",
    query: "parking Baguio",
    icon: "P",
    iconClass: "parking",
    values: ["parking", "motorcycle_parking"],
  },
  food: {
    label: "Restaurants",
    query: "restaurant Baguio",
    icon: "R",
    iconClass: "food",
    values: ["restaurant", "cafe", "fast_food", "food_court"],
  },
  fuel: {
    label: "Gas stations",
    query: "gas station Baguio",
    icon: "F",
    iconClass: "fuel",
    values: ["fuel"],
  },
};

const activeMapCategories = new Set();
const poiCache = new Map();
const poiFailures = new Set();
const poiRequests = new Map();
const poiLayers = new Map();
Object.keys(mapSearchCategories).forEach((category) => {
  poiLayers.set(category, map ? L.layerGroup() : null);
});

function renderMapStatus() {
  if (!mapAvailable) {
    mapViewTitle.textContent = "Map unavailable";
    mapViewStatus.textContent =
      "The interactive map failed to load. Check your connection and refresh the page.";
    locationStatus.textContent = mapViewStatus.textContent;
    return;
  }

  const categoryMessages = [...activeMapCategories].map((category) => {
    const config = mapSearchCategories[category];
    if (poiFailures.has(category)) {
      return `${config.label} pins could not be loaded.`;
    }
    if (!poiCache.has(category)) {
      return `Loading ${config.label.toLowerCase()} pins…`;
    }
    const count = poiCache.get(category).length;
    return `${count} ${config.label.toLowerCase()} pins shown.`;
  });
  const status = [currentRouteMessage, ...categoryMessages]
    .filter(Boolean)
    .join(" ");
  mapViewStatus.textContent = status;
  locationStatus.textContent = status;
}

function updateMapLayerButtons() {
  mapCategoryButtons.forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(
        button.dataset.mapCategory === "route"
          ? activeMapCategories.size === 0
          : activeMapCategories.has(button.dataset.mapCategory),
      ),
    );
  });
}

function makeRouteIcon(label, end) {
  return L.divIcon({
    className: "route-div-icon",
    html: `<span class="route-marker route-marker-${end ? "end" : "start"}"><span>${label}</span></span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

function makePoiIcon(category) {
  const config = mapSearchCategories[category];
  return L.divIcon({
    className: "poi-div-icon",
    html: `<span class="poi-marker ${config.iconClass}">${config.icon}</span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

function makePoiPopup(feature, category) {
  const properties = feature.properties || {};
  const popup = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = properties.name || mapSearchCategories[category].label;
  popup.appendChild(name);

  const address = [
    properties.housenumber,
    properties.street,
    properties.locality,
    properties.city,
  ]
    .filter(Boolean)
    .join(", ");
  if (address) {
    const details = document.createElement("div");
    details.textContent = address;
    popup.appendChild(details);
  }
  return popup;
}

function renderPoiCategory(category) {
  const layer = poiLayers.get(category);
  if (!layer) return;
  layer.clearLayers();
  const config = mapSearchCategories[category];

  (poiCache.get(category) || []).forEach((feature) => {
    const coordinates = feature.geometry && feature.geometry.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length < 2) return;
    const [longitude, latitude] = coordinates;
    const name = feature.properties && feature.properties.name;
    L.marker([latitude, longitude], {
      icon: makePoiIcon(category),
      title: name || config.label,
      alt: name || config.label,
    })
      .bindPopup(makePoiPopup(feature, category))
      .addTo(layer);
  });
  if (activeMapCategories.has(category)) layer.addTo(map);
}

async function loadPoiCategory(category) {
  if (!map || poiCache.has(category) || poiRequests.has(category)) {
    if (poiCache.has(category)) renderPoiCategory(category);
    return;
  }

  const config = mapSearchCategories[category];
  const controller = new AbortController();
  poiRequests.set(category, controller);
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  renderMapStatus();

  try {
    const params = new URLSearchParams({
      q: config.query,
      limit: "100",
      lat: "16.41",
      lon: "120.60",
      bbox: "120.50,16.33,120.68,16.52",
    });
    const response = await fetch(
      `https://photon.komoot.io/api/?${params.toString()}`,
      { signal: controller.signal },
    );
    if (!response.ok) {
      throw new Error(`Place search returned HTTP ${response.status}`);
    }

    const result = await response.json();
    if (!Array.isArray(result.features)) {
      throw new Error("Place search returned an invalid response");
    }
    const categoryValues = new Set(config.values);
    const features = result.features.filter((feature) => {
      const properties = feature.properties || {};
      const coordinates = feature.geometry && feature.geometry.coordinates;
      if (
        properties.osm_key !== "amenity" ||
        !categoryValues.has(properties.osm_value) ||
        !Array.isArray(coordinates) ||
        coordinates.length < 2
      ) {
        return false;
      }
      const [longitude, latitude] = coordinates;
      return (
        latitude >= 16.33 &&
        latitude <= 16.52 &&
        longitude >= 120.5 &&
        longitude <= 120.68
      );
    });

    poiCache.set(category, features);
    poiFailures.delete(category);
    renderPoiCategory(category);
  } catch (error) {
    if (!controller.signal.aborted) {
      console.error(`Failed to load ${config.label.toLowerCase()} pins`, error);
    } else {
      console.error(`Timed out loading ${config.label.toLowerCase()} pins`);
    }
    poiFailures.add(category);
  } finally {
    window.clearTimeout(timeout);
    if (poiRequests.get(category) === controller) {
      poiRequests.delete(category);
    }
    renderMapStatus();
  }
}

function showMapCategory(category) {
  if (category === "route") {
    activeMapCategories.clear();
    poiLayers.forEach((layer) => {
      if (layer && map && map.hasLayer(layer)) map.removeLayer(layer);
    });
    if (currentRouteMessage.startsWith("The route could not")) {
      routeSignature = "";
    }
    updateMapForSelection();
  } else if (mapSearchCategories[category]) {
    if (activeMapCategories.has(category)) {
      activeMapCategories.delete(category);
      if (map && poiLayers.get(category)) map.removeLayer(poiLayers.get(category));
    } else {
      activeMapCategories.add(category);
      if (poiCache.has(category)) {
        renderPoiCategory(category);
      } else {
        loadPoiCategory(category);
      }
    }
  } else {
    return;
  }
  updateMapLayerButtons();
  renderMapStatus();
}

function showParkingCategory() {
  if (!activeMapCategories.has("parking")) showMapCategory("parking");
}

async function fetchRoute(originCoordinates, destination, originName, mode, requestId) {
  const profile = mode === "walking" ? "routed-foot" : "routed-car";
  const start = `${originCoordinates[1]},${originCoordinates[0]}`;
  const end = `${destination.coordinates[1]},${destination.coordinates[0]}`;
  const url =
    `https://routing.openstreetmap.de/${profile}/route/v1/driving/` +
    `${start};${end}?overview=full&geometries=geojson&steps=false`;
  const controller = new AbortController();
  routeRequestController = controller;
  const timeout = window.setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Route service returned HTTP ${response.status}`);
    }
    const result = await response.json();
    const route = result.routes && result.routes[0];
    const coordinates =
      route && route.geometry && route.geometry.coordinates;
    if (result.code !== "Ok" || !Array.isArray(coordinates) || !coordinates.length) {
      throw new Error("No route was returned for these stops");
    }
    if (requestId !== routeRequestId) return;

    const path = coordinates.map(([longitude, latitude]) => [
      latitude,
      longitude,
    ]);
    const routeLine = L.polyline(path, {
      color: "#315f9b",
      weight: 5,
      opacity: 0.9,
      lineJoin: "round",
    }).addTo(routeLineLayer);
    map.fitBounds(routeLine.getBounds().pad(0.12), {
      padding: [24, 24],
      maxZoom: 15,
    });
    currentRouteMessage = `Route ready: ${originName} to ${destination.n}.`;
  } catch (error) {
    if (requestId !== routeRequestId) return;
    console.error("Failed to calculate the route", error);
    currentRouteMessage =
      "The route could not be calculated. Check your connection and try again.";
  } finally {
    window.clearTimeout(timeout);
    if (routeRequestController === controller) routeRequestController = null;
    if (requestId === routeRequestId) renderMapStatus();
  }
}

function updateMapForSelection() {
  closeMapPlacePanel(false);
  if (itineraryRequestId > 0) {
    itineraryRequestId += 1;
    if (itineraryRouteController) itineraryRouteController.abort();
    itineraryRouteController = null;
  }
  if (itineraryLayer) itineraryLayer.clearLayers();
  if (itineraryRouteLayer) itineraryRouteLayer.clearLayers();
  if (itinerarySelectedRouteLayer) itinerarySelectedRouteLayer.clearLayers();
  itineraryStopRoutes = [];
  itineraryRouteReady = false;
  itineraryRouteFailed = false;
  selectedItineraryStopIndex = null;
  const destination = findPlace(toSelect.value);
  if (!destination) return;
  if (!mapAvailable) {
    renderMapStatus();
    return;
  }

  const originPlace = findPlace(fromSelect.value);
  const originCoordinates =
    fromSelect.value === currentLocationOption && currentLocation
      ? [currentLocation.latitude, currentLocation.longitude]
      : originPlace
        ? originPlace.coordinates
        : null;
  const originName = originPlace
    ? originPlace.n
    : originCoordinates
      ? "My current location"
      : "Baguio City";
  const mode = $("mode").value;
  mapViewTitle.textContent = originCoordinates
    ? `${originName} to ${destination.n}`
    : "Baguio City map";
  mapElement.setAttribute(
    "aria-label",
    `Map showing the route from ${originName} to ${destination.n} and selected place pins`,
  );

  const nextSignature = JSON.stringify({
    originCoordinates,
    destination: destination.coordinates,
    mode,
  });
  if (nextSignature === routeSignature) {
    renderMapStatus();
    return;
  }
  routeSignature = nextSignature;
  routeRequestId += 1;
  const requestId = routeRequestId;
  if (routeRequestController) routeRequestController.abort();
  routeLineLayer.clearLayers();
  routeEndpointLayer.clearLayers();

  if (destination.coordinates) {
    L.marker(destination.coordinates, {
      icon: makeRouteIcon("B", true),
      title: `Destination: ${destination.n}`,
      alt: `Destination: ${destination.n}`,
    }).addTo(routeEndpointLayer);
  }
  if (originCoordinates) {
    L.marker(originCoordinates, {
      icon: makeRouteIcon("A", false),
      title: `Starting point: ${originName}`,
      alt: `Starting point: ${originName}`,
    }).addTo(routeEndpointLayer);
  }

  if (!originCoordinates) {
    currentRouteMessage = `Choose a first stop to show a route to ${destination.n}.`;
    if (map && destination.coordinates) map.setView(destination.coordinates, 13);
  } else if (mode === "transit") {
    currentRouteMessage =
      "Public transit routing is not available in this map. Choose driving or walking.";
    map.setView(destination.coordinates, 13);
  } else {
    currentRouteMessage = `Calculating route from ${originName} to ${destination.n}…`;
    map.setView(destination.coordinates, 13);
    fetchRoute(
      originCoordinates,
      destination,
      originName,
      mode,
      requestId,
    );
  }
  renderMapStatus();
}

if (map) {
  mapTiles.on("tileerror", (event) => {
    console.error("A Baguio map tile failed to load", event);
  });
} else {
  currentRouteMessage =
    "The interactive map failed to load. Check your connection and refresh the page.";
}

function pinCurrentLocation(onLocated, onFailure) {
  if (!navigator.geolocation) {
    const message =
      "Location access is unavailable in this browser. Use an HTTPS page and a supported browser.";
    locationStatus.textContent = message;
    if (onFailure) onFailure(message);
    return;
  }

  locateMeButton.disabled = true;
  locationStatus.textContent = "Requesting permission to find your location…";
  navigator.geolocation.getCurrentPosition(
    (position) => {
      currentLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      fromSelect.value = currentLocationOption;
      locateMeButton.disabled = false;
      if (onLocated) {
        onLocated(currentLocation);
        return;
      }
      updateMapForSelection();
    },
    (error) => {
      locateMeButton.disabled = false;
      const errorMessages = {
        1: "Location permission was denied. Allow location access in your browser and try again.",
        2: "Your location could not be determined. Check that location services are enabled.",
        3: "The location request timed out. Try again.",
      };
      const message =
        errorMessages[error.code] ||
        "Unable to determine your location. Please try again.";
      locationStatus.textContent = message;
      if (onFailure) onFailure(message);
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
  );
}

function getItineraryLegPath(leg) {
  if (!leg || !Array.isArray(leg.steps)) return null;
  const path = [];
  leg.steps.forEach((step) => {
    const coordinates = step.geometry && step.geometry.coordinates;
    if (!Array.isArray(coordinates)) return;
    coordinates.forEach(([longitude, latitude]) => {
      const previous = path[path.length - 1];
      if (
        !previous ||
        previous[0] !== latitude ||
        previous[1] !== longitude
      ) {
        path.push([latitude, longitude]);
      }
    });
  });
  return path.length > 1 ? path : null;
}

function highlightItineraryStopRoute(index) {
  if (!itinerarySelectedRouteLayer || !itineraryStopRoutes[index]) return;
  selectedItineraryStopIndex = index;
  itinerarySelectedRouteLayer.clearLayers();
  const stopRoute = itineraryStopRoutes[index];
  if (!itineraryRouteReady) {
    currentRouteMessage = `Calculating the route to Stop ${index + 1}: ${stopRoute.destination}…`;
  } else if (!stopRoute.path) {
    currentRouteMessage = itineraryRouteFailed
      ? `The route to Stop ${index + 1}: ${stopRoute.destination} could not be calculated.`
      : `No route segment is available for Stop ${index + 1}: ${stopRoute.destination}.`;
  } else {
    L.polyline(stopRoute.path, {
      color: "#fff",
      weight: 10,
      opacity: 0.95,
      lineJoin: "round",
    }).addTo(itinerarySelectedRouteLayer);
    L.polyline(stopRoute.path, {
      color: "#e56f35",
      weight: 6,
      opacity: 1,
      lineJoin: "round",
    }).addTo(itinerarySelectedRouteLayer);
    currentRouteMessage =
      `Highlighted route from ${stopRoute.origin} to Stop ${index + 1}: ` +
      `${stopRoute.destination}.`;
  }
  renderMapStatus();
}

async function fetchItineraryRoute(
  stops,
  locationCoordinates,
  locationError,
  requestId,
) {
  const routePoints = [
    ...(locationCoordinates ? [locationCoordinates] : []),
    ...stops
      .map((stop) => findPlace(stop.placeId))
      .filter((place) => place && place.coordinates)
      .map((place) => place.coordinates),
  ];
  if (routePoints.length < 2) {
    itineraryRouteReady = true;
    itineraryRouteFailed = false;
    currentRouteMessage = locationError
      ? `Your location could not be pinned: ${locationError} Add another stop to show a route.`
      : "Add another stop to show a driving route.";
    if (selectedItineraryStopIndex !== null) {
      highlightItineraryStopRoute(selectedItineraryStopIndex);
    }
    renderMapStatus();
    return;
  }

  const coordinates = routePoints
    .map(([latitude, longitude]) => `${longitude},${latitude}`)
    .join(";");
  const url =
    "https://routing.openstreetmap.de/routed-car/route/v1/driving/" +
    `${coordinates}?overview=full&geometries=geojson&steps=true`;
  const controller = new AbortController();
  itineraryRouteController = controller;
  const timeout = window.setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Route service returned HTTP ${response.status}`);
    }
    const result = await response.json();
    const route = result.routes && result.routes[0];
    const geometry = route && route.geometry && route.geometry.coordinates;
    const legs = route && route.legs;
    if (
      result.code !== "Ok" ||
      !Array.isArray(geometry) ||
      geometry.length < 2 ||
      !Array.isArray(legs) ||
      legs.length < routePoints.length - 1
    ) {
      throw new Error("No route was returned for the itinerary stops");
    }
    if (requestId !== itineraryRequestId) return;

    const path = geometry.map(([longitude, latitude]) => [latitude, longitude]);
    L.polyline(path, {
      color: "#fff",
      weight: 9,
      opacity: 0.9,
      lineJoin: "round",
    }).addTo(itineraryRouteLayer);
    L.polyline(path, {
      color: "#315f9b",
      weight: 5,
      opacity: 0.95,
      lineJoin: "round",
    }).addTo(itineraryRouteLayer);
    itineraryRouteReady = true;
    itineraryRouteFailed = false;
    itineraryStopRoutes = stops.map((stop, index) => {
      const legIndex = locationCoordinates ? index : index - 1;
      const leg = legIndex >= 0 ? legs[legIndex] : null;
      const previousPlace =
        index > 0 ? findPlace(stops[index - 1].placeId) : null;
      return {
        origin: previousPlace
          ? previousPlace.n
          : locationCoordinates
            ? "your location"
            : null,
        destination: findPlace(stop.placeId).n,
        path: getItineraryLegPath(leg),
      };
    });
    currentRouteMessage =
      `${locationError ? "Your location could not be pinned. " : ""}` +
      `Driving route shown through ${stops.length} numbered stops in itinerary order.`;
  } catch (error) {
    if (requestId !== itineraryRequestId) return;
    console.error("Failed to calculate the full-day itinerary route", error);
    itineraryRouteReady = true;
    itineraryRouteFailed = true;
    currentRouteMessage =
      `${locationError ? `Your location could not be pinned: ${locationError} ` : ""}` +
      "The driving route could not be calculated.";
  } finally {
    window.clearTimeout(timeout);
    if (itineraryRouteController === controller) {
      itineraryRouteController = null;
    }
    if (requestId === itineraryRequestId) {
      if (selectedItineraryStopIndex !== null) {
        highlightItineraryStopRoute(selectedItineraryStopIndex);
      } else {
        renderMapStatus();
      }
    }
  }
}

function showItineraryStops(stops, locationError, requestId) {
  if (requestId !== itineraryRequestId) return;
  const bounds = [];
  const locationCoordinates =
    !locationError && currentLocation
      ? [currentLocation.latitude, currentLocation.longitude]
      : null;
  itineraryRouteReady = false;
  itineraryRouteFailed = false;
  selectedItineraryStopIndex = null;
  itineraryStopRoutes = stops.map((stop, index) => {
    const previousPlace =
      index > 0 ? findPlace(stops[index - 1].placeId) : null;
    return {
      origin: previousPlace
        ? previousPlace.n
        : locationCoordinates
          ? "your location"
          : null,
      destination: findPlace(stop.placeId).n,
      path: null,
    };
  });
  itinerarySelectedRouteLayer.clearLayers();

  if (locationCoordinates) {
    const locationCard = document.createElement("article");
    locationCard.className = "itinerary-place-card";
    const locationTitle = document.createElement("h3");
    locationTitle.textContent = "Your current location";
    const locationDescription = document.createElement("p");
    locationDescription.className = "itinerary-place-description";
    locationDescription.textContent =
      "Starting point for your full-day itinerary route.";
    locationCard.append(locationTitle, locationDescription);
    const locationMarker = L.marker(locationCoordinates, {
      icon: L.divIcon({
        className: "itinerary-div-icon",
        html: '<span class="itinerary-marker itinerary-marker-location">You</span>',
        iconSize: [42, 34],
        iconAnchor: [21, 17],
      }),
      title: "Your current location",
      alt: "Your current location",
    })
      .addTo(itineraryLayer);
    locationMarker.on("click", () => {
      openMapPlacePanel("Your location", locationCard, locationMarker);
    });
    bounds.push(locationCoordinates);
  }

  stops.forEach((stop, index) => {
    const place = findPlace(stop.placeId);
    if (!place || !place.coordinates) return;
    const marker = L.marker(place.coordinates, {
      icon: L.divIcon({
        className: "itinerary-div-icon",
        html: `<span class="itinerary-marker">${index + 1}</span>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      }),
      title: `Stop ${index + 1}: ${place.n}`,
      alt: `Stop ${index + 1}: ${place.n}`,
      zIndexOffset: 1000 - index,
    });
    marker.bindTooltip(`Stop ${index + 1}: ${place.n}`, {
      permanent: true,
      direction: "right",
      offset: [18, 0],
      opacity: 1,
      className: "itinerary-stop-label",
    });
    const popup = document.createElement("article");
    popup.className = "itinerary-place-card";
    const photos = document.createElement("div");
    photos.className = "itinerary-place-photos";
    photos.setAttribute("role", "group");
    photos.setAttribute("aria-label", `${place.n} photos`);
    place.images.forEach((filename, photoIndex) => {
      const image = document.createElement("img");
      image.className = "itinerary-place-photo";
      image.src = `../Images/${filename}`;
      image.alt = `${place.n} photo ${photoIndex + 1}`;
      image.loading = "lazy";
      photos.appendChild(image);
    });
    const category = document.createElement("span");
    category.className = "itinerary-place-category";
    category.textContent = place.c;
    const name = document.createElement("h3");
    name.textContent = place.n;
    const description = document.createElement("p");
    description.className = "itinerary-place-description";
    description.textContent = place.d;
    const tip = document.createElement("p");
    tip.className = "itinerary-place-tip";
    tip.textContent = place.t;
    popup.append(photos, category, name, description, tip);
    if (stop.time) {
      const plannedTime = document.createElement("p");
      plannedTime.className = "itinerary-place-time";
      plannedTime.textContent = `Planned visit: ${stop.time}`;
      popup.appendChild(plannedTime);
    }
    const routeInfo = document.createElement("div");
    routeInfo.className = "itinerary-stop-route";
    const routeTitle = document.createElement("strong");
    routeTitle.textContent = `Route to Stop ${index + 1}`;
    const routeOrigin = document.createElement("p");
    routeOrigin.textContent = itineraryStopRoutes[index].origin
      ? `From ${itineraryStopRoutes[index].origin}`
      : "This is the first planned stop.";
    routeInfo.append(routeTitle, routeOrigin);
    if (itineraryStopRoutes[index].origin) {
      const highlightButton = document.createElement("button");
      highlightButton.className = "itinerary-stop-route-button";
      highlightButton.type = "button";
      highlightButton.textContent = "Highlight route on map";
      highlightButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        highlightItineraryStopRoute(index);
      });
      routeInfo.appendChild(highlightButton);
    }
    popup.appendChild(routeInfo);
    marker.on("click", () => {
      openMapPlacePanel(`Stop ${index + 1}: ${place.n}`, popup, marker);
      highlightItineraryStopRoute(index);
    });
    marker.addTo(itineraryLayer);
    bounds.push(place.coordinates);
  });

  itineraryRouteLayer.clearLayers();
  itinerarySelectedRouteLayer.clearLayers();
  mapViewTitle.textContent = "Full-day itinerary route";
  mapElement.setAttribute(
    "aria-label",
    "Map showing your current location and numbered itinerary stops in visit order",
  );
  currentRouteMessage = locationError
    ? `Your location could not be pinned: ${locationError} Numbered itinerary stops are shown in visit order.`
    : `Your location is pinned. ${stops.length} itinerary stops are numbered in visit order. Calculating the driving route…`;
  renderMapStatus();
  fetchItineraryRoute(stops, locationCoordinates, locationError, requestId);

  if (bounds.length) {
    window.requestAnimationFrame(() => {
      map.invalidateSize();
      map.fitBounds(L.latLngBounds(bounds).pad(0.18), {
        padding: [24, 24],
        maxZoom: 14,
      });
    });
  }
}

function openFullDayRoute(stops) {
  $("map").scrollIntoView();
  closeMapPlacePanel(false);
  if (!mapAvailable || !itineraryLayer) {
    renderMapStatus();
    return;
  }

  itineraryRequestId += 1;
  const requestId = itineraryRequestId;
  if (itineraryRouteController) itineraryRouteController.abort();
  itineraryLayer.clearLayers();
  itineraryRouteLayer.clearLayers();
  itinerarySelectedRouteLayer.clearLayers();
  itineraryStopRoutes = [];
  itineraryRouteReady = false;
  itineraryRouteFailed = false;
  selectedItineraryStopIndex = null;
  routeRequestId += 1;
  if (routeRequestController) routeRequestController.abort();
  routeSignature = "";
  routeLineLayer.clearLayers();
  routeEndpointLayer.clearLayers();
  activeMapCategories.clear();
  poiLayers.forEach((layer) => {
    if (layer && map.hasLayer(layer)) map.removeLayer(layer);
  });
  updateMapLayerButtons();
  mapViewTitle.textContent = "Finding your location…";
  currentRouteMessage = "Pinning your location before adding the itinerary stops…";
  renderMapStatus();
  pinCurrentLocation(
    () => showItineraryStops(stops, null, requestId),
    (message) => showItineraryStops(stops, message, requestId),
  );
}

function createPhotoGallery(place) {
  const gallery = document.createElement("div");
  gallery.className = "photo-gallery";
  gallery.setAttribute("role", "group");
  gallery.setAttribute("aria-label", `${place.n} photos`);

  const frame = document.createElement("div");
  frame.className = "photo-gallery-frame";
  const image = document.createElement("img");
  image.className = "photo-gallery-image";
  image.alt = `${place.n} photo`;
  image.draggable = false;
  image.tabIndex = 0;
  image.setAttribute("role", "button");
  const previous = document.createElement("button");
  previous.className = "photo-gallery-arrow previous";
  previous.type = "button";
  previous.setAttribute("aria-label", `Previous ${place.n} photo`);
  previous.textContent = "‹";
  const next = document.createElement("button");
  next.className = "photo-gallery-arrow next";
  next.type = "button";
  next.setAttribute("aria-label", `Next ${place.n} photo`);
  next.textContent = "›";
  const dots = document.createElement("div");
  dots.className = "photo-gallery-dots";
  dots.setAttribute("role", "group");
  dots.setAttribute("aria-label", `${place.n} photo navigation`);
  frame.append(image, previous, next, dots);
  gallery.appendChild(frame);

  const items = place.images.map((filename, photoIndex) => ({
    src: `../Images/${filename}`,
    alt: `${place.n} photo ${photoIndex + 1}`,
  }));
  const dotButtons = items.map((_, index) => {
    const dot = document.createElement("button");
    dot.className = "photo-gallery-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Show ${place.n} photo ${index + 1}`);
    dot.addEventListener("click", () => showPhoto(index));
    dots.appendChild(dot);
    return dot;
  });
  let currentIndex = 0;
  let autoSlideTimer = null;

  function showPhoto(index) {
    currentIndex = (index + items.length) % items.length;
    image.src = items[currentIndex].src;
    image.alt = items[currentIndex].alt;
    image.setAttribute("aria-label", `View full-size ${items[currentIndex].alt}`);
    image.animate([{ opacity: 0.45 }, { opacity: 1 }], {
      duration: 500,
      easing: "ease-in-out",
    });
    dotButtons.forEach((dot, dotIndex) => {
      dot.setAttribute("aria-pressed", String(dotIndex === currentIndex));
    });
    const multiplePhotos = items.length > 1;
    previous.disabled = !multiplePhotos;
    next.disabled = !multiplePhotos;
  }

  function openFullSizePhoto() {
    setLightboxPhotos(place, items, currentIndex);
    if (typeof photoLightbox.showModal === "function") {
      photoLightboxTrigger = image;
      photoLightboxReturnScroll = {
        left: window.scrollX,
        top: window.scrollY,
      };
      image.focus({ preventScroll: true });
      photoLightbox.showModal();
    } else {
      window.open(items[currentIndex].src, "_blank", "noopener");
    }
  }

  image.addEventListener("click", openFullSizePhoto);
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openFullSizePhoto();
    }
  });
  function startAutoplay() {
    if (items.length < 2 || autoSlideTimer !== null) return;
    autoSlideTimer = window.setInterval(
      () => showPhoto(currentIndex + 1),
      10000,
    );
    galleryTimers.add(autoSlideTimer);
  }

  function stopAutoplay() {
    if (autoSlideTimer === null) return;
    window.clearInterval(autoSlideTimer);
    galleryTimers.delete(autoSlideTimer);
    autoSlideTimer = null;
  }

  previous.addEventListener("click", () => showPhoto(currentIndex - 1));
  next.addEventListener("click", () => showPhoto(currentIndex + 1));
  gallery.addEventListener("mouseenter", startAutoplay);
  gallery.addEventListener("mouseleave", stopAutoplay);
  let touchStartX = null;
  frame.addEventListener("pointerdown", (event) => {
    touchStartX =
      event.pointerType === "touch" || event.pointerType === "pen"
        ? event.clientX
        : null;
  });
  frame.addEventListener("pointerup", (event) => {
    if (touchStartX === null) return;
    const swipeDistance = event.clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(swipeDistance) >= 45) {
      showPhoto(currentIndex + (swipeDistance < 0 ? 1 : -1));
    }
  });
  frame.addEventListener("pointercancel", () => {
    touchStartX = null;
  });

  showPhoto(currentIndex);

  return gallery;
}

function pickPlace(id) {
  const place = findPlace(id);
  if (!place) return;

  toSelect.value = id;
  updateMapForSelection();
}

fromSelect.addEventListener("change", () => {
  if (fromSelect.value === currentLocationOption && !currentLocation) {
    pinCurrentLocation();
    return;
  }
  updateMapForSelection();
});
toSelect.addEventListener("change", updateMapForSelection);
$("mode").addEventListener("change", updateMapForSelection);
locateMeButton.addEventListener("click", pinCurrentLocation);
findParkingButton.addEventListener("click", showParkingCategory);
mapCategoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    showMapCategory(button.dataset.mapCategory);
  });
});
if (parkingNav) {
  parkingNav.addEventListener("click", () => {
    window.setTimeout(showParkingCategory, 0);
  });
}

updateMapForSelection();

const categories = ["All", ...new Set(places.map((place) => place.c))];
const initialPlaceCount = 5;
const showMoreButton = $("show-more-places");
let currentCategory = "All";
let showAllPlaces = false;

function renderPlaces() {
  galleryTimers.forEach((timer) => window.clearInterval(timer));
  galleryTimers.clear();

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
      showAllPlaces = false;
      renderPlaces();
    });
    chips.appendChild(button);
  });

  const cards = $("cards");
  cards.replaceChildren();
  const filteredPlaces = places.filter(
    (place) => currentCategory === "All" || place.c === currentCategory,
  );
  const visiblePlaces = showAllPlaces
    ? filteredPlaces
    : filteredPlaces.slice(0, initialPlaceCount);
  showMoreButton.hidden = filteredPlaces.length <= initialPlaceCount;
  showMoreButton.textContent = showAllPlaces ? "Show Less" : "Show More...";

  visiblePlaces.forEach((place, index) => {
    const card = document.createElement("article");
    card.className = "card place-tile";
    if (index === 0 && visiblePlaces.length >= 3) {
      card.classList.add("place-tile-featured");
    }

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = place.c;
    const heading = document.createElement("h3");
    heading.textContent = place.n;
    const gallery = createPhotoGallery(place);
    card.append(gallery, tag, heading);
    cards.appendChild(card);
  });
}

showMoreButton.addEventListener("click", () => {
  showAllPlaces = !showAllPlaces;
  renderPlaces();
});

renderPlaces();

const suggestedDays = [
  {
    title: "City centre & local flavours",
    stops: [
      { time: "08:30", placeId: "burnham", description: "Enjoy a cool morning stroll or rent a pedal boat before the park gets busy." },
      { time: "10:30", placeId: "market", description: "Browse the market for fresh strawberries, local coffee and pasalubong." },
      { time: "12:30", placeId: "session", description: "Take a relaxed lunch break at a café or bakery along Baguio’s main street." },
      { time: "15:00", placeId: "botanical", description: "Explore the shaded garden paths and learn about Cordillera culture." },
    ],
  },
  {
    title: "Pine trails & mountain views",
    stops: [
      { time: "09:00", placeId: "johnhay", description: "Walk the pine trails at Camp John Hay and leave time for a café stop." },
      { time: "13:30", placeId: "wright", description: "Visit Wright Park and see the reflecting pool and The Mansion gates." },
      { time: "16:00", placeId: "mines", description: "Take in the mountain views and browse the local souvenir stalls." },
    ],
  },
  {
    title: "Art, heritage & a relaxed send-off",
    stops: [
      { time: "09:30", placeId: "tamawan", description: "Explore the village huts, local art studios and gallery at an unhurried pace." },
      { time: "12:00", placeId: "bencab", description: "Visit the museum collections; check opening hours before travelling." },
      { time: "16:00", placeId: "session", description: "Return to the city centre for a final snack or last-minute pasalubong." },
    ],
  },
  {
    title: "A slower day among the pines",
    stops: [
      { time: "09:30", placeId: "johnhay", description: "Take an easy forest walk, with time for breakfast or coffee nearby." },
      { time: "14:00", placeId: "burnham", description: "Keep the afternoon flexible for a boat ride, bike rental or a rest in the park." },
    ],
  },
  {
    title: "Gardens & local discoveries",
    stops: [
      { time: "09:30", placeId: "botanical", description: "Explore the garden paths and cultural exhibits at a slower pace." },
      { time: "13:00", placeId: "market", description: "Try a local lunch and pick up treats you missed on your first visit." },
    ],
  },
  {
    title: "Choose your favourite neighbourhood",
    stops: [
      { time: "10:00", placeId: "session", description: "Revisit a favourite café, shop or city-centre stop." },
      { time: "14:00", placeId: "wright", description: "Enjoy a flexible afternoon around the eastern parks." },
    ],
  },
  {
    title: "A final Baguio morning",
    stops: [
      { time: "09:00", placeId: "market", description: "Pick up fresh produce and pasalubong before your trip home." },
      { time: "11:00", placeId: "burnham", description: "Finish with a relaxed city-centre walk, allowing time for traffic." },
    ],
  },
];
const itineraryStorageKey = "baguio-guide-itinerary";
const tripStartStorageKey = "baguio-guide-trip-start";
const millisecondsPerDay = 24 * 60 * 60 * 1000;

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseLocalDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return localDateString(date) === value ? date : null;
}

function dateOnly(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dateOffset(date, startDate) {
  const dateUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const startUtc = Date.UTC(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate(),
  );
  return Math.round((dateUtc - startUtc) / millisecondsPerDay);
}

function formatTripDate(date, options) {
  return new Intl.DateTimeFormat(undefined, options).format(date);
}

const today = dateOnly(new Date());

function makeSuggestedDays(count) {
  return suggestedDays.slice(0, count).map((day) => ({
    title: day.title,
    stops: day.stops.map((stop) => ({ ...stop })),
  }));
}

function readSavedItinerary() {
  try {
    const saved = JSON.parse(localStorage.getItem(itineraryStorageKey));
    if (
      Array.isArray(saved) &&
      saved.length >= 1 &&
      saved.length <= suggestedDays.length &&
      saved.every(
        (day) =>
          typeof day.title === "string" &&
          Array.isArray(day.stops) &&
          day.stops.every(
            (stop) =>
              typeof stop.time === "string" &&
              typeof stop.description === "string" &&
              places.some((place) => place.id === stop.placeId),
          ),
      )
    ) {
      return saved;
    }
  } catch (error) {
    console.warn("Could not load the saved itinerary.", error);
  }
  return makeSuggestedDays(3);
}

function readSavedTripStart() {
  try {
    const saved = parseLocalDate(localStorage.getItem(tripStartStorageKey));
    if (saved && saved >= today) return saved;
  } catch (error) {
    console.warn("Could not load the saved trip date.", error);
  }
  return new Date(today);
}

let itinerary = readSavedItinerary();
let selectedDay = 0;
let tripStartDate = readSavedTripStart();
let calendarMonth = new Date(
  tripStartDate.getFullYear(),
  tripStartDate.getMonth(),
  1,
);
$("stay-days").value = String(itinerary.length);

function saveItinerary() {
  try {
    localStorage.setItem(itineraryStorageKey, JSON.stringify(itinerary));
  } catch (error) {
    console.warn("Could not save the itinerary on this device.", error);
  }
}

function saveTripStart() {
  try {
    localStorage.setItem(tripStartStorageKey, localDateString(tripStartDate));
  } catch (error) {
    console.warn("Could not save the trip date on this device.", error);
  }
}

function updateTripSettingsSummary() {
  const stayLength = $("stay-days").selectedOptions[0].textContent;
  $("trip-settings-summary").textContent =
    `Trip details · ${formatTripDate(tripStartDate, { dateStyle: "medium" })} · ${stayLength}`;
}

function renderTripCalendar() {
  const calendar = $("trip-calendar");
  calendar.replaceChildren();
  $("calendar-month").textContent = formatTripDate(calendarMonth, {
    month: "long",
    year: "numeric",
  });
  $("calendar-prev").disabled =
    calendarMonth.getFullYear() === today.getFullYear() &&
    calendarMonth.getMonth() === today.getMonth();

  ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].forEach((weekday) => {
    const label = document.createElement("span");
    label.className = "calendar-weekday";
    label.textContent = weekday;
    label.setAttribute("aria-hidden", "true");
    calendar.appendChild(label);
  });

  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  for (let blankIndex = 0; blankIndex < firstWeekday; blankIndex += 1) {
    const blank = document.createElement("span");
    blank.setAttribute("aria-hidden", "true");
    calendar.appendChild(blank);
  }

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber += 1) {
    const date = new Date(year, month, dayNumber);
    const stayDay = dateOffset(date, tripStartDate);
    const isTripDate = stayDay >= 0 && stayDay < itinerary.length;
    const button = document.createElement("button");
    button.className = "calendar-date";
    button.type = "button";
    button.textContent = String(dayNumber);
    button.disabled = date < today;
    button.setAttribute(
      "aria-label",
      `Start trip on ${formatTripDate(date, { dateStyle: "full" })}${isTripDate ? `, Day ${stayDay + 1} of your stay` : ""}`,
    );
    button.setAttribute("aria-pressed", String(stayDay === 0));
    if (isTripDate) button.classList.add("trip-date");
    if (stayDay === 0) button.classList.add("trip-start");
    if (!button.disabled) {
      button.addEventListener("click", () => {
        tripStartDate = date;
        selectedDay = 0;
        calendarMonth = new Date(year, month, 1);
        saveTripStart();
        updateTripSettingsSummary();
        renderItinerary();
      });
    }
    calendar.appendChild(button);
  }

  $("trip-date-summary").textContent =
    `Trip starts ${formatTripDate(tripStartDate, { dateStyle: "medium" })}. ` +
    `${itinerary.length}-day stay highlighted; past dates are disabled.`;
}

function updateDateCalendar(direction) {
  calendarMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + direction,
    1,
  );
  renderTripCalendar();
}

$("calendar-prev").addEventListener("click", () => updateDateCalendar(-1));
$("calendar-next").addEventListener("click", () => updateDateCalendar(1));

function renderItinerary() {
  selectedDay = Math.min(selectedDay, itinerary.length - 1);
  renderTripCalendar();
  updateTripSettingsSummary();

  const dayButtons = $("days");
  dayButtons.replaceChildren();
  itinerary.forEach((day, index) => {
    const button = document.createElement("button");
    button.className = "chip";
    button.type = "button";
    button.textContent = `Day ${index + 1}`;
    button.setAttribute("aria-pressed", String(index === selectedDay));
    button.addEventListener("click", () => {
      selectedDay = index;
      renderItinerary();
    });
    dayButtons.appendChild(button);
  });

  const day = itinerary[selectedDay];
  const itineraryDate = new Date(
    tripStartDate.getFullYear(),
    tripStartDate.getMonth(),
    tripStartDate.getDate() + selectedDay,
  );
  $("daytitle").textContent =
    `Day ${selectedDay + 1} · ${formatTripDate(itineraryDate, { weekday: "short", month: "short", day: "numeric" })} · ${day.title}`;

  const ids = day.stops.map((stop) => stop.placeId);
  const routeLink = $("fullroute");
  if (ids.length) {
    routeLink.href = "#map";
    routeLink.hidden = false;
  } else {
    routeLink.hidden = true;
  }
  routeLink.onclick = (event) => {
    event.preventDefault();
    openFullDayRoute(day.stops);
  };

  const timeline = $("tl");
  timeline.replaceChildren();
  day.stops.forEach((stop, stopIndex) => {
    const place = findPlace(stop.placeId);
    const item = document.createElement("li");
    item.className = "itinerary-stop";
    const fields = document.createElement("div");
    fields.className = "itinerary-stop-fields";
    const timeLabel = document.createElement("label");
    timeLabel.textContent = "Time";
    const timeInput = document.createElement("input");
    timeInput.type = "time";
    timeInput.value = stop.time;
    timeInput.setAttribute("aria-label", `Time for ${place.n}`);
    timeInput.addEventListener("change", () => {
      stop.time = timeInput.value;
      saveItinerary();
    });
    timeLabel.appendChild(timeInput);

    const placeLabel = document.createElement("label");
    placeLabel.textContent = "Place";
    const placeSelect = document.createElement("select");
    placeSelect.setAttribute("aria-label", `Place for stop ${stopIndex + 1}`);
    places.forEach((optionPlace) =>
      addOption(placeSelect, optionPlace.id, optionPlace.n),
    );
    placeSelect.value = stop.placeId;
    placeSelect.addEventListener("change", () => {
      stop.placeId = placeSelect.value;
      saveItinerary();
      renderItinerary();
    });
    placeLabel.appendChild(placeSelect);
    fields.append(timeLabel, placeLabel);

    const noteLabel = document.createElement("label");
    noteLabel.className = "itinerary-note";
    noteLabel.textContent = "Your plan for this stop";
    const noteInput = document.createElement("textarea");
    noteInput.rows = 2;
    noteInput.value = stop.description;
    noteInput.setAttribute("aria-label", `Notes for ${place.n}`);
    noteInput.addEventListener("change", () => {
      stop.description = noteInput.value;
      saveItinerary();
    });
    noteLabel.appendChild(noteInput);

    const heading = document.createElement("h3");
    heading.textContent = place.n;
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
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Remove stop";
    removeButton.addEventListener("click", () => {
      day.stops.splice(stopIndex, 1);
      saveItinerary();
      renderItinerary();
    });
    row.append(showButton, navigateLink, removeButton);
    item.append(fields, heading, noteLabel, row);
    timeline.appendChild(item);
  });
}

$("stay-days").addEventListener("change", (event) => {
  const requestedDays = Number(event.currentTarget.value);
  itinerary = itinerary.slice(0, requestedDays);
  if (itinerary.length < requestedDays) {
    itinerary.push(...makeSuggestedDays(requestedDays).slice(itinerary.length));
  }
  selectedDay = Math.min(selectedDay, itinerary.length - 1);
  saveItinerary();
  renderItinerary();
});

$("suggest-itinerary").addEventListener("click", () => {
  itinerary = makeSuggestedDays(Number($("stay-days").value));
  selectedDay = 0;
  saveItinerary();
  renderItinerary();
});

$("add-stop").addEventListener("click", () => {
  itinerary[selectedDay].stops.push({
    time: "12:00",
    placeId: "session",
    description: "Add a note about what you would like to do here.",
  });
  saveItinerary();
  renderItinerary();
});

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

function weatherAnimationType(code) {
  if (code === 0) return "clear";
  if (code === 1 || code === 2) return "partly-cloudy";
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return "snow";
  if (code >= 95) return "storm";
  return "cloudy";
}

async function loadBaguioWeather() {
  const weatherCard = $("weather");
  const weatherUpdated = $("weather-updated");
  weatherCard.classList.add("is-loading");
  weatherCard.setAttribute("aria-busy", "true");
  weatherUpdated.textContent = "Updating live conditions…";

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
    weatherCard.dataset.weather = weatherAnimationType(current.weather_code);
    $("weather-feels").textContent =
      `${Math.round(current.apparent_temperature)} °C`;
    $("weather-humidity").textContent =
      `${Math.round(current.relative_humidity_2m)}%`;
    $("weather-wind").textContent =
      `${Math.round(current.wind_speed_10m)} km/h`;

    const updated = new Date(current.time);
    weatherUpdated.textContent =
      `Updated ${updated.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" })} · Manila time`;
    weatherCard.classList.remove("is-updating");
    void weatherCard.offsetWidth;
    weatherCard.classList.add("is-updating");
    window.setTimeout(() => weatherCard.classList.remove("is-updating"), 900);
  } catch (error) {
    $("weather-temp").textContent = "Unavailable";
    $("weather-condition").textContent = "Could not load live weather";
    $("weather-icon").textContent = "—";
    weatherCard.dataset.weather = "cloudy";
    weatherUpdated.textContent = "Please check your connection";
  } finally {
    weatherCard.classList.remove("is-loading");
    weatherCard.setAttribute("aria-busy", "false");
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
const passwordResetForm = $("password-reset-form");
const authMessage = $("auth-message");
const authSms = $("auth-sms");
let mfaChallenge = null;
const authAccount = $("auth-account");
const authSwitch = $("auth-switch");
const authSwitchButton = authSwitch.querySelector("button");
const idleTimeoutOverlay = $("idle-timeout-overlay");
const logoutConfirmOverlay = $("logout-confirm-overlay");
const IDLE_WARNING_MS = 14 * 60 * 1000;
const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
const authApiHost =
  window.location.hostname === "localhost" ? "localhost" : "127.0.0.1";
const AUTH_API_BASE =
  window.AUTH_API_BASE || `http://${authApiHost}:3000/api/auth`;
let authMode = "login";
let authReturnFocus = null;
let resetOtpRequested = false;
let idleWarningTimer = null;
let idleLogoutTimer = null;
let idleCountdownTimer = null;
let idleLogoutRetryTimer = null;
let idleLogoutAt = 0;
let lastUserActivityAt = 0;
let signedIn = false;
let idleLogoutInProgress = false;
let lastActivityEventAt = 0;

async function authApiRequest(path, payload) {
  const csrfResponse = await fetch(`${AUTH_API_BASE}/csrf`, {
    credentials: "include",
  });
  const csrfData = await csrfResponse.json();
  if (!csrfResponse.ok || typeof csrfData.csrfToken !== "string")
    throw new Error(csrfData.error || "Could not initialize a secure request.");
  const csrfToken = csrfData.csrfToken;

  const response = await fetch(`${AUTH_API_BASE}${path}`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.error || "Authentication request failed.");
  return data;
}

function setAuthAccount(user) {
  $("open-login").hidden = Boolean(user);
  $("open-signup").hidden = Boolean(user);
  $("auth-logout").hidden = !user;
  authAccount.hidden = !user;
  authAccount.textContent = user ? user.name : "";
  signedIn = Boolean(user);
  if (signedIn) scheduleIdleTimeout();
  else clearIdleTimeouts();
}

function clearIdleTimeouts() {
  clearTimeout(idleWarningTimer);
  clearTimeout(idleLogoutTimer);
  clearTimeout(idleLogoutRetryTimer);
  clearInterval(idleCountdownTimer);
  idleWarningTimer = null;
  idleLogoutTimer = null;
  idleLogoutRetryTimer = null;
  idleCountdownTimer = null;
  idleLogoutInProgress = false;
  idleTimeoutOverlay.hidden = true;
  $("idle-timeout-status").textContent = "";
}

function scheduleIdleTimeout() {
  clearIdleTimeouts();
  if (!signedIn) return;
  lastUserActivityAt = Date.now();
  idleLogoutAt = lastUserActivityAt + IDLE_TIMEOUT_MS;
  idleWarningTimer = setTimeout(showIdleTimeoutWarning, IDLE_WARNING_MS);
  idleLogoutTimer = setTimeout(() => void logOutForIdle(), IDLE_TIMEOUT_MS);
}

function updateIdleCountdown() {
  const remainingSeconds = Math.max(
    0,
    Math.ceil((idleLogoutAt - Date.now()) / 1000),
  );
  $("idle-timeout-status").textContent =
    remainingSeconds === 1
      ? "Logging out in 1 second."
      : `Logging out in ${remainingSeconds} seconds.`;
  if (remainingSeconds === 0) void logOutForIdle();
}

function showIdleTimeoutWarning() {
  if (!signedIn || !idleTimeoutOverlay.hidden) return;
  idleTimeoutOverlay.hidden = false;
  $("idle-stay-signed-in").disabled = false;
  $("idle-log-out").disabled = false;
  updateIdleCountdown();
  idleCountdownTimer = setInterval(updateIdleCountdown, 1000);
  $("idle-stay-signed-in").focus();
}

async function logOutForIdle() {
  if (!signedIn || idleLogoutInProgress) return;
  idleLogoutInProgress = true;
  clearTimeout(idleLogoutTimer);
  clearTimeout(idleLogoutRetryTimer);
  clearInterval(idleCountdownTimer);
  idleLogoutTimer = null;
  idleLogoutRetryTimer = null;
  idleCountdownTimer = null;
  $("idle-stay-signed-in").disabled = true;
  $("idle-log-out").disabled = true;
  $("idle-timeout-status").textContent = "Logging you out...";
  try {
    await authApiRequest("/logout", {});
    setAuthAccount(null);
  } catch (error) {
    idleLogoutInProgress = false;
    $("idle-stay-signed-in").disabled = false;
    $("idle-log-out").disabled = false;
    $("idle-timeout-status").textContent =
      `Could not complete logout. Retrying shortly. ${authErrorMessage(error)}`;
    idleLogoutRetryTimer = setTimeout(() => void logOutForIdle(), 15000);
  }
}

function recordUserActivity() {
  if (!signedIn || !idleTimeoutOverlay.hidden || idleLogoutInProgress) return;
  const now = Date.now();
  if (now - lastActivityEventAt < 1000) return;
  lastActivityEventAt = now;
  scheduleIdleTimeout();
}

function checkIdleTimeoutOnVisibility() {
  if (!signedIn || document.visibilityState !== "visible") return;
  const idleDuration = Date.now() - lastUserActivityAt;
  if (idleDuration >= IDLE_TIMEOUT_MS) {
    void logOutForIdle();
  } else if (idleDuration >= IDLE_WARNING_MS) {
    showIdleTimeoutWarning();
  }
}

async function refreshAuthSession() {
  try {
    const response = await fetch(`${AUTH_API_BASE}/me`, {
      credentials: "include",
    });
    if (!response.ok) {
      setAuthAccount(null);
      return;
    }
    const data = await response.json();
    setAuthAccount(data.user);
  } catch (error) {
    setAuthAccount(null);
    console.error("Could not check the existing login session.", error);
  }
}

function authErrorMessage(error) {
  return error instanceof TypeError
    ? "Cannot reach the authentication server. Confirm the backend is running and open this page from a local web server (http://localhost or http://127.0.0.1), not directly as a file."
    : error.message || "Authentication request failed.";
}

void refreshAuthSession();

function setAuthMessage(message) {
  authMessage.textContent = message;
}

function setAuthFieldError(inputId, message) {
  const input = $(inputId);
  const error = $(`${inputId}-error`);
  input.classList.toggle("is-invalid", Boolean(message));
  input.setAttribute("aria-invalid", String(Boolean(message)));
  error.textContent = message;
  return !message;
}

function validateAuthField(inputId) {
  const input = $(inputId);
  const value = input.value.trim();
  let message = "";

  if (inputId === "auth-name") {
    if (!value) message = "Please enter your name.";
    else if (value.length < 10)
      message = "Name must be at least 10 characters.";
    else if (value.length > 50)
      message = "Name must be 50 characters or fewer.";
    else if (!/^[\p{L}\p{M} .]+$/u.test(value))
      message = "Name may only contain letters, spaces, and periods.";
  } else if (inputId === "auth-email") {
    if (!value) message = "Please enter your email address.";
    else if (value.length < 6)
      message = "Enter a valid email address.";
    else if (value.length > 50)
      message = "Email must be 50 characters or fewer.";
    else if (
      !/^[A-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?$/i.test(
        value,
      )
    )
      message = "Enter a valid email address.";
  } else if (
    ["auth-email-otp", "auth-sms-otp", "auth-mfa-otp"].includes(inputId)
  ) {
    if (!value) message = "Please enter the OTP.";
    else if (value.length > 6) message = "OTP must be 6 characters or fewer.";
    else if (!/^\d{6}$/.test(value))
      message = "OTP must contain exactly 6 digits.";
  } else if (
    inputId === "auth-password" ||
    inputId === "auth-sms-password"
  ) {
    if (!input.value) message = "Please enter your password.";
    else if (
      inputId === "auth-password" &&
      authMode === "signup" &&
      Array.from(input.value).length < 12
    )
      message = "Password must be at least 12 characters.";
    else if (new TextEncoder().encode(input.value).length > 72)
      message = "Password must be no more than 72 UTF-8 bytes.";
  } else if (
    inputId === "auth-phone" ||
    inputId === "auth-signup-phone"
  ) {
    if (!value && inputId === "auth-phone")
      message = "Please enter your mobile number.";
    else if (value && !/^(?:9\d{9}|09\d{9})$/.test(value))
      message = "Enter a valid 10- or 11-digit Philippine mobile number.";
  }

  return setAuthFieldError(inputId, message);
}

function clearAuthFieldErrors() {
  [
    "auth-name",
    "auth-email",
    "auth-email-otp",
    "auth-password",
    "auth-phone",
    "auth-signup-phone",
    "auth-sms-otp",
    "auth-sms-password",
    "auth-mfa-otp",
  ].forEach((inputId) => setAuthFieldError(inputId, ""));
}

function maskPasswordInputs(container) {
  container.querySelectorAll("[data-password-target]").forEach((button) => {
    const input = $(button.dataset.passwordTarget);
    input.type = "password";
    button.setAttribute("aria-label", "Show password");
    button.setAttribute("aria-pressed", "false");
  });
}

document.querySelectorAll("[data-password-target]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = $(button.dataset.passwordTarget);
    const isVisible = input.type === "password";
    input.type = isVisible ? "text" : "password";
    button.setAttribute("aria-label", isVisible ? "Hide password" : "Show password");
    button.setAttribute("aria-pressed", String(isVisible));
    input.focus();
  });
});

[
  "auth-name",
  "auth-email",
  "auth-email-otp",
  "auth-password",
  "auth-phone",
  "auth-signup-phone",
  "auth-sms-otp",
  "auth-sms-password",
  "auth-mfa-otp",
].forEach((inputId) => {
  const input = $(inputId);
  input.addEventListener("blur", () => validateAuthField(inputId));
  input.addEventListener("input", () => {
    if (
      [
        "auth-phone",
        "auth-signup-phone",
        "auth-email-otp",
        "auth-sms-otp",
        "auth-mfa-otp",
      ].includes(inputId)
    ) {
      input.value = input.value.replace(/\D/g, "");
    }
    if (input.classList.contains("is-invalid")) validateAuthField(inputId);
  });
});

function setAuthMode(mode) {
  authMode = mode;
  mfaChallenge = null;
  maskPasswordInputs(authForm);
  showPasswordReset(false);
  const isSignup = mode === "signup";
  $("forgot-password").hidden = isSignup;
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
  $("auth-signup-phone-wrap").hidden = !isSignup;
  $("auth-email-otp-wrap").hidden = !isSignup;
  $("auth-terms-wrap").hidden = !isSignup;
  $("auth-credentials").hidden = false;
  $("auth-mfa-wrap").hidden = true;
  $("auth-submit").textContent = isSignup ? "Create account" : "Log in";
  $("auth-submit").disabled = false;
  $("auth-mfa-otp").value = "";
  $("auth-password").autocomplete = isSignup
    ? "new-password"
    : "current-password";
  $("auth-title").textContent = isSignup
    ? "Create your account"
    : "Welcome back";
  $("auth-subtitle").textContent = isSignup
    ? "Join us and start planning your Baguio trip."
    : "Log in to continue planning your visit.";
  authSwitch.firstChild.textContent = isSignup
    ? "Already have an account? "
    : "New to The Baguio Guide? ";
  authSwitchButton.textContent = isSignup ? "Log in" : "Create an account";
  authSwitchButton.dataset.authMode = isSignup ? "login" : "signup";
  clearAuthFieldErrors();
  setAuthMessage("");
}

function showSmsOptions(show) {
  maskPasswordInputs(authSms);
  showPasswordReset(false);
  authSms.hidden = !show;
  $("auth-tabs").hidden = show;
  $("auth-providers").hidden = show;
  document.querySelector(".auth-divider").hidden = show;
  authForm.hidden = show;
  authSwitch.hidden = show;
  if (show) {
    $("sms-message").textContent =
      "Use your password and SMS code to verify your phone and sign in. Future password sign-ins will also require an SMS code.";
    $("auth-phone").focus();
  }
}

function showPasswordReset(show) {
  const isReset = Boolean(show);
  $("auth-tabs").hidden = isReset;
  $("auth-providers").hidden = isReset;
  document.querySelector(".auth-divider").hidden = isReset;
  authForm.hidden = isReset;
  passwordResetForm.hidden = !isReset;
  authSwitch.hidden = isReset;
  authSms.hidden = true;
  if (!isReset) maskPasswordInputs(passwordResetForm);
  if (isReset) {
    passwordResetForm.reset();
    maskPasswordInputs(passwordResetForm);
    resetOtpRequested = false;
    $("reset-verification-fields").hidden = true;
    [
      "reset-email",
      "reset-otp",
      "reset-password",
      "reset-password-confirm",
    ].forEach((inputId) => {
      $(inputId).classList.remove("is-invalid");
      $(inputId).setAttribute("aria-invalid", "false");
    });
    [
      "reset-email-error",
      "reset-otp-error",
      "reset-password-error",
      "reset-password-confirm-error",
    ].forEach((errorId) => {
      $(errorId).textContent = "";
    });
    $("auth-title").textContent = "Reset your password";
    $("auth-subtitle").textContent =
      "Choose where to receive a code for your verified account contact.";
    $("reset-email").value = $("auth-email").value.trim();
    $("reset-message").textContent = "";
    $("reset-email").focus();
  }
}

function openAuth(mode) {
  authReturnFocus = document.activeElement;
  showPasswordReset(false);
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

const accountMenu = document.querySelector(".account-menu");
function openAuthFromAccount(mode) {
  accountMenu.open = false;
  accountMenu.querySelector("summary").focus();
  openAuth(mode);
}

function openLogoutConfirmation() {
  logoutConfirmOverlay.hidden = false;
  $("logout-confirm-message").textContent = "";
  $("logout-confirm").disabled = false;
  $("logout-cancel").disabled = false;
  $("logout-cancel").focus();
}

function closeLogoutConfirmation() {
  logoutConfirmOverlay.hidden = true;
  $("auth-logout").focus();
}

$("open-login").addEventListener("click", () => openAuthFromAccount("login"));
$("open-signup").addEventListener("click", () => openAuthFromAccount("signup"));
$("auth-close").addEventListener("click", closeAuth);
$("forgot-password").addEventListener("click", () => showPasswordReset(true));
$("reset-back").addEventListener("click", () => {
  showPasswordReset(false);
  $("auth-title").textContent = "Welcome back";
  $("auth-subtitle").textContent = "Log in to continue planning your visit.";
  $("auth-email").focus();
});
$("login-tab").addEventListener("click", () => setAuthMode("login"));
$("signup-tab").addEventListener("click", () => setAuthMode("signup"));
$("sms-back").addEventListener("click", () => showSmsOptions(false));
$("idle-stay-signed-in").addEventListener("click", () => {
  if (signedIn) scheduleIdleTimeout();
});
$("idle-log-out").addEventListener("click", () => void logOutForIdle());
idleTimeoutOverlay.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const stayButton = $("idle-stay-signed-in");
  const logoutButton = $("idle-log-out");
  if (event.shiftKey && document.activeElement === stayButton) {
    event.preventDefault();
    logoutButton.focus();
  } else if (!event.shiftKey && document.activeElement === logoutButton) {
    event.preventDefault();
    stayButton.focus();
  }
});
["pointermove", "pointerdown", "keydown", "touchstart", "scroll"].forEach(
  (eventName) =>
    document.addEventListener(eventName, recordUserActivity, {
      passive: true,
      capture: true,
    }),
);
document.addEventListener("visibilitychange", checkIdleTimeoutOnVisibility);
$("auth-logout").addEventListener("click", () => {
  openLogoutConfirmation();
});
$("logout-cancel").addEventListener("click", closeLogoutConfirmation);
logoutConfirmOverlay.addEventListener("keydown", (event) => {
  const cancelButton = $("logout-cancel");
  const logoutButton = $("logout-confirm");
  if (event.key === "Escape") {
    event.preventDefault();
    closeLogoutConfirmation();
  } else if (
    event.key === "Tab" &&
    event.shiftKey &&
    document.activeElement === cancelButton
  ) {
    event.preventDefault();
    logoutButton.focus();
  } else if (
    event.key === "Tab" &&
    !event.shiftKey &&
    document.activeElement === logoutButton
  ) {
    event.preventDefault();
    cancelButton.focus();
  }
});
$("logout-confirm").addEventListener("click", async () => {
  const logoutButton = $("logout-confirm");
  const cancelButton = $("logout-cancel");
  logoutButton.disabled = true;
  cancelButton.disabled = true;
  $("logout-confirm-message").textContent = "";
  try {
    await authApiRequest("/logout", {});
    setAuthAccount(null);
    logoutConfirmOverlay.hidden = true;
    accountMenu.querySelector("summary").focus();
  } catch (error) {
    $("logout-confirm-message").textContent = authErrorMessage(error);
    logoutButton.disabled = false;
    cancelButton.disabled = false;
    logoutButton.focus();
  }
});
$("email-send-otp").addEventListener("click", async () => {
  setAuthMessage("");
  if (!validateAuthField("auth-email")) {
    $("auth-email").focus();
    return;
  }
  const button = $("email-send-otp");
  button.disabled = true;
  try {
    const data = await authApiRequest("/otp/request", {
      channel: "email",
      purpose: "signup",
      destination: $("auth-email").value.trim(),
    });
    setAuthMessage(data.message);
  } catch (error) {
    setAuthMessage(authErrorMessage(error));
  } finally {
    button.disabled = false;
  }
});
$("sms-send-otp").addEventListener("click", async () => {
  if (!validateAuthField("auth-phone")) {
    $("auth-phone").focus();
    return;
  }
  const button = $("sms-send-otp");
  button.disabled = true;
  try {
    const data = await authApiRequest("/otp/request", {
      channel: "sms",
      purpose: "login",
      destination: $("auth-phone").value.trim(),
    });
    $("sms-message").textContent = data.message;
  } catch (error) {
    $("sms-message").textContent = authErrorMessage(error);
  } finally {
    button.disabled = false;
  }
});

function clearResetRequest(message = "") {
  resetOtpRequested = false;
  $("reset-verification-fields").hidden = true;
  $("reset-otp").value = "";
  $("reset-message").textContent = message;
}

function resetDeliveryChannel() {
  return passwordResetForm.querySelector(
    'input[name="reset-channel"]:checked',
  ).value;
}

function validateResetEmail() {
  const input = $("reset-email");
  const email = input.value.trim();
  const valid =
    email.length >= 6 &&
    email.length <= 50 &&
    /^[A-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?$/i.test(email);
  input.classList.toggle("is-invalid", !valid);
  input.setAttribute("aria-invalid", String(!valid));
  $("reset-email-error").textContent = valid ? "" : "Enter a valid account email address.";
  return valid;
}

$("reset-email").addEventListener("input", () => {
  validateResetEmail();
  if (resetOtpRequested) clearResetRequest("Request a new code for this email address.");
});
passwordResetForm
  .querySelectorAll('input[name="reset-channel"]')
  .forEach((input) =>
    input.addEventListener("change", () =>
      clearResetRequest("Request a new code for this delivery option."),
    ),
  );
$("reset-otp").addEventListener("input", (event) => {
  event.target.value = event.target.value.replace(/\D/g, "");
  const invalid = !/^\d{6}$/.test(event.target.value);
  event.target.classList.toggle("is-invalid", invalid);
  $("reset-otp-error").textContent = invalid ? "Enter the 6-digit code." : "";
});

$("reset-send-code").addEventListener("click", async () => {
  $("reset-message").textContent = "";
  if (!validateResetEmail()) {
    $("reset-email").focus();
    return;
  }
  const button = $("reset-send-code");
  button.disabled = true;
  try {
    const data = await authApiRequest("/password-reset/request", {
      email: $("reset-email").value.trim(),
      channel: resetDeliveryChannel(),
    });
    resetOtpRequested = true;
    $("reset-verification-fields").hidden = false;
    $("reset-message").textContent = data.message;
    $("reset-otp").focus();
  } catch (error) {
    $("reset-message").textContent = authErrorMessage(error);
  } finally {
    button.disabled = false;
  }
});

passwordResetForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  $("reset-message").textContent = "";
  if (!validateResetEmail()) {
    $("reset-email").focus();
    return;
  }
  if (!resetOtpRequested) {
    $("reset-message").textContent = "Request a verification code first.";
    $("reset-send-code").focus();
    return;
  }
  const otp = $("reset-otp").value.trim();
  const password = $("reset-password").value;
  const confirmation = $("reset-password-confirm").value;
  if (!/^\d{6}$/.test(otp)) {
    $("reset-otp-error").textContent = "Enter the 6-digit code.";
    $("reset-otp").focus();
    return;
  }
  if (
    Array.from(password).length < 12 ||
    new TextEncoder().encode(password).length > 72
  ) {
    $("reset-password-error").textContent =
      "Password must be at least 12 characters and no more than 72 UTF-8 bytes.";
    $("reset-password").focus();
    return;
  }
  $("reset-password-error").textContent = "";
  if (confirmation !== password) {
    $("reset-password-confirm-error").textContent = "Passwords do not match.";
    $("reset-password-confirm").focus();
    return;
  }
  $("reset-password-confirm-error").textContent = "";

  const button = $("reset-submit");
  button.disabled = true;
  try {
    const data = await authApiRequest("/password-reset/confirm", {
      email: $("reset-email").value.trim(),
      channel: resetDeliveryChannel(),
      otp,
      password,
    });
    const email = $("reset-email").value.trim();
    clearResetRequest();
    passwordResetForm.reset();
    showPasswordReset(false);
    setAuthMode("login");
    $("auth-email").value = email;
    setAuthMessage(data.message);
    $("auth-password").focus();
  } catch (error) {
    $("reset-message").textContent = authErrorMessage(error);
  } finally {
    button.disabled = false;
  }
});

$("sms-continue").addEventListener("click", async () => {
  const validPhone = validateAuthField("auth-phone");
  const validPassword = validateAuthField("auth-sms-password");
  const validOtp = validateAuthField("auth-sms-otp");
  if (!validPhone || !validPassword || !validOtp) {
    const invalidField = !validPhone
      ? "auth-phone"
      : !validPassword
        ? "auth-sms-password"
        : "auth-sms-otp";
    $(invalidField).focus();
    return;
  }
  const button = $("sms-continue");
  button.disabled = true;
  try {
    const data = await authApiRequest("/login/sms", {
      phone: $("auth-phone").value.trim(),
      password: $("auth-sms-password").value,
      otp: $("auth-sms-otp").value.trim(),
    });
    setAuthAccount(data.user);
    closeAuth();
  } catch (error) {
    $("sms-message").textContent = authErrorMessage(error);
  } finally {
    button.disabled = false;
  }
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
    const provider = button.dataset.provider;
    if (provider === "sms") {
      showSmsOptions(true);
      if (authMode === "signup")
        $("sms-message").textContent =
          "SMS OTP is only available to log in to existing accounts. Use the Log in tab first.";
      return;
    }
    if (provider === "google" || provider === "facebook")
      window.location.assign(`${AUTH_API_BASE}/oauth/${provider}/start`);
  });
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setAuthMessage("");
  const isSignup = authMode === "signup";
  const fields = mfaChallenge
    ? ["auth-mfa-otp"]
    : isSignup
      ? [
          "auth-name",
          "auth-signup-phone",
          "auth-email",
          "auth-email-otp",
          "auth-password",
        ]
      : ["auth-email", "auth-password"];
  const invalidFields = fields.filter(
    (inputId) => !validateAuthField(inputId),
  );
  if (invalidFields.length) {
    $(invalidFields[0]).focus();
    return;
  }
  if (isSignup && !$("auth-terms").checked) {
    setAuthMessage("Please accept the Terms and Privacy Policy.");
    $("auth-terms").focus();
    return;
  }

  const submitButton = $("auth-submit");
  submitButton.disabled = true;
  try {
    if (mfaChallenge) {
      const data = await authApiRequest("/login/mfa/verify", {
        challenge: mfaChallenge,
        otp: $("auth-mfa-otp").value.trim(),
      });
      mfaChallenge = null;
      setAuthAccount(data.user);
      closeAuth();
      return;
    }

    if (isSignup) {
      const data = await authApiRequest("/register", {
        name: $("auth-name").value.trim(),
        email: $("auth-email").value.trim(),
        phone: $("auth-signup-phone").value.trim() || undefined,
        password: $("auth-password").value,
        otp: $("auth-email-otp").value.trim(),
      });
      setAuthMode("login");
      setAuthMessage(data.message);
      $("auth-email").focus();
      return;
    }

    const data = await authApiRequest("/login", {
      email: $("auth-email").value.trim(),
      password: $("auth-password").value,
    });
    if (data.mfaRequired) {
      if (typeof data.challenge !== "string")
        throw new Error("Could not start multi-factor sign-in.");
      mfaChallenge = data.challenge;
      $("auth-credentials").hidden = true;
      $("auth-mfa-wrap").hidden = false;
      $("auth-submit").textContent = "Verify code";
      $("auth-mfa-otp").focus();
      setAuthMessage(data.message);
      return;
    }
    setAuthAccount(data.user);
    closeAuth();
  } catch (error) {
    setAuthMessage(authErrorMessage(error));
  } finally {
    submitButton.disabled = false;
  }
});

const oauthRedirectParams = new URLSearchParams(window.location.search);
const oauthStatus = oauthRedirectParams.get("oauth");
if (oauthStatus) {
  const cleanUrl = new URL(window.location.href);
  cleanUrl.searchParams.delete("oauth");
  cleanUrl.searchParams.delete("reason");
  window.history.replaceState(null, "", cleanUrl);

  if (oauthStatus === "error") {
    const oauthErrorMessages = {
      account_exists:
        "An account with this email already exists. Sign in with your existing method.",
      account_unavailable: "This account cannot sign in right now.",
      cancelled: "Social sign-in was cancelled.",
      email_unavailable:
        "The provider did not return a usable email address. Allow email access and try again.",
      mfa_unavailable:
        "Could not send the required SMS verification code. Please try again later.",
      provider_failure: "Could not verify with the provider. Please try again.",
      provider_not_configured:
        "Social sign-in is not configured on the server yet.",
      state_invalid: "Social sign-in expired or could not be verified. Please try again.",
    };
    openAuth("login");
    setAuthMessage(
      oauthErrorMessages[oauthRedirectParams.get("reason")] ||
        "Social sign-in failed. Please try again.",
    );
  } else if (oauthStatus === "mfa_required") {
    openAuth("login");
    $("auth-credentials").hidden = true;
    $("auth-mfa-wrap").hidden = false;
    $("auth-submit").textContent = "Verify code";
    setAuthMessage("A verification code was sent to your verified mobile number.");
    fetch(`${AUTH_API_BASE}/oauth/mfa/challenge`, {
      credentials: "include",
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || typeof data.challenge !== "string")
          throw new Error(data.error || "Could not resume secure sign-in.");
        mfaChallenge = data.challenge;
        $("auth-mfa-otp").focus();
      })
      .catch((error) => {
        mfaChallenge = null;
        setAuthMessage(error.message || "Could not resume secure sign-in.");
        $("auth-submit").disabled = true;
      });
  }
}
