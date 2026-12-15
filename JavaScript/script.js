const places = [
  {
    id: "burnham",
    n: "Burnham Park",
    c: "Nature",
    q: "Burnham Park, Baguio",
    d: "The city’s central park, with a small lake for pedal boats, bike rentals and open lawns.",
    t: "Free entry",
    images: ["Burnham Park.jpg", "Burnham Park 2.jpg"],
  },
  {
    id: "session",
    n: "Session Road",
    c: "Food & Markets",
    q: "Session Road, Baguio",
    d: "Baguio’s main street for cafés, bookshops, bakeries and people-watching.",
    t: "Best in the evening",
    images: ["Session Road.jpg", "Night Market.jpg"],
  },
  {
    id: "market",
    n: "City Market",
    c: "Food & Markets",
    q: "Baguio City Market",
    d: "Fresh strawberries, vegetables, local coffee, woven goods and pasalubong.",
    t: "Go early",
    images: ["City Market.jpg"],
  },
  {
    id: "botanical",
    n: "Botanical Garden",
    c: "Nature",
    q: "Baguio Botanical Garden",
    d: "Landscaped gardens with Igorot village replicas and shaded paths.",
    t: "1–2 hours",
    images: ["Botanical Garden.jpg", "Botanical.jpg"],
  },
  {
    id: "wright",
    n: "Wright Park & The Mansion",
    c: "Views",
    q: "Wright Park, Baguio",
    d: "Famous for its pony rides and reflecting pool, facing the presidential summer residence.",
    t: "Photo stop",
    images: ["The Mansion.jpg"],
  },
  {
    id: "mines",
    n: "Mines View Park",
    c: "Views",
    q: "Mines View Park, Baguio",
    d: "A lookout over the Itogon mountains with souvenir stalls and local snacks.",
    t: "Sunset views",
    images: ["Minesview.jpg", "BG view.jpg"],
  },
  {
    id: "johnhay",
    n: "Camp John Hay",
    c: "Nature",
    q: "Camp John Hay, Baguio",
    d: "Pine forest trails, the Cemetery of Negativism and upscale dining.",
    t: "Half day",
    images: ["Camp John Hay.jpg", "Camp John Hay 2.jpg"],
  },
  {
    id: "tamawan",
    n: "Tam-awan Village",
    c: "Culture",
    q: "Tam-awan Village, Baguio",
    d: "A reconstructed Cordillera village with huts, art studios and a gallery.",
    t: "1–2 hours",
    images: ["Tan-awan.jpg"],
  },
  {
    id: "bencab",
    n: "BenCab Museum",
    c: "Culture",
    q: "BenCab Museum, Asin Road, Baguio",
    d: "Contemporary Filipino art and Cordillera artifacts in a hillside setting, with a garden café.",
    t: "2 hours",
    images: ["Ben Cab Museum.jpg", "Ben Cab Museum 1.jpg", "Ben cab Museum 2.jpg"],
  },
];

const googleMapsDirections = "https://www.google.com/maps/dir/?api=1";
const galleryTimers = new Set();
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
  photoLightboxNavigateLink.href = `${googleMapsDirections}&destination=${encodeURIComponent(place.q)}`;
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
  themeToggle.setAttribute("aria-checked", String(currentTheme() === "dark"));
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

const heroSlideSources = [
  "BG view.jpg",
  "Burnham Park 3.jpg",
  "Minesview 2.jpg",
  "Botanical Garden 3.jpg",
];
const heroBackground = $("hero-background");
const heroIndicators = $("hero-indicators");
const heroSlides = [];
const heroDots = [];
let currentHeroSlide = 0;

heroSlideSources.forEach((filename, index) => {
  const slide = document.createElement("img");
  slide.className = "hero-background-slide";
  slide.src = `../Images/${filename}`;
  slide.alt = "";
  slide.draggable = false;
  if (index === currentHeroSlide) slide.classList.add("is-active");
  heroBackground.appendChild(slide);
  heroSlides.push(slide);

  const dot = document.createElement("span");
  dot.className = "hero-indicator";
  dot.setAttribute("aria-hidden", "true");
  if (index === currentHeroSlide) dot.classList.add("is-active");
  heroIndicators.appendChild(dot);
  heroDots.push(dot);
});

function showNextHeroSlide() {
  heroSlides[currentHeroSlide].classList.remove("is-active");
  heroDots[currentHeroSlide].classList.remove("is-active");
  currentHeroSlide = (currentHeroSlide + 1) % heroSlides.length;
  heroSlides[currentHeroSlide].classList.add("is-active");
  heroDots[currentHeroSlide].classList.add("is-active");
}

const prefersReducedMotion =
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!prefersReducedMotion && heroSlides.length > 1) {
  window.setInterval(showNextHeroSlide, 6500);
}

function addOption(select, value, text) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  select.appendChild(option);
}

const fromSelect = $("from");
const toSelect = $("to");
const mapFrame = $("google-map-frame");
const locationStatus = $("location-status");
const locateMeButton = $("locate-me");
const findParkingButton = $("find-parking");
const parkingKey = $("parking-key");
const parkingNav = $("parking-nav");
const currentLocationOption = "current-location";
let currentLocation = null;
let parkingSearchActive = false;
addOption(fromSelect, "", "Choose a starting point");
addOption(fromSelect, currentLocationOption, "My current location");

places.forEach((place) => {
  addOption(fromSelect, place.id, place.n);
  addOption(toSelect, place.id, place.n);
});

function findPlace(id) {
  return places.find((place) => place.id === id);
}

function updateMapForSelection() {
  parkingSearchActive = false;
  parkingKey.hidden = true;
  const destination = findPlace(toSelect.value);
  if (!destination) return;

  const originPlace = findPlace(fromSelect.value);
  const origin = originPlace
    ? originPlace.q
    : fromSelect.value === currentLocationOption && currentLocation
      ? `${currentLocation.latitude},${currentLocation.longitude}`
      : "";
  const mapUrl = new URL("https://maps.google.com/maps");
  mapFrame.title = `Google Maps map focused on ${destination.n}`;

  if (origin) {
    const directionFlags = {
      driving: "d",
      walking: "w",
      transit: "r",
      "two-wheeler": "d",
    };
    mapUrl.searchParams.set("saddr", origin);
    mapUrl.searchParams.set("daddr", destination.q);
    mapUrl.searchParams.set(
      "dirflg",
      directionFlags[$("mode").value] || "d",
    );
  } else {
    mapUrl.searchParams.set("q", destination.q);
    mapUrl.searchParams.set("z", "15");
  }

  mapUrl.searchParams.set("output", "embed");
  mapFrame.src = mapUrl.toString();

  if (origin) {
    locationStatus.textContent = `Showing directions to ${destination.n}.`;
  } else if (fromSelect.value === currentLocationOption) {
    locationStatus.textContent =
      "Allow location access to show directions from your current location.";
  } else {
    locationStatus.textContent = `Map centered on ${destination.n}. Choose your starting point or pin your current location.`;
  }
}

function findParkingSpaces() {
  const destination = findPlace(toSelect.value);
  if (!destination) {
    locationStatus.textContent =
      "Choose a destination before searching for nearby parking.";
    return;
  }

  const mapUrl = new URL("https://maps.google.com/maps");
  mapUrl.searchParams.set(
    "q",
    currentLocation
      ? "parking near Baguio City"
      : `parking near ${destination.q}`,
  );
  if (currentLocation) {
    mapUrl.searchParams.set(
      "ll",
      `${currentLocation.latitude},${currentLocation.longitude}`,
    );
  }
  mapUrl.searchParams.set("z", "15");
  mapUrl.searchParams.set("output", "embed");
  mapFrame.title = currentLocation
    ? "Google Maps parking spaces around Baguio City, centered near your current location"
    : `Google Maps parking spaces near ${destination.n}`;
  mapFrame.src = mapUrl.toString();
  parkingSearchActive = true;
  parkingKey.hidden = false;
  locationStatus.textContent = currentLocation
    ? `Showing parking around Baguio City, centered near your current location. Your route destination remains ${destination.n}; select a pin for directions.`
    : `Showing parking near ${destination.n}. Select a pin on the map to open its directions.`;
  mapFrame.scrollIntoView({ behavior: "smooth", block: "center" });
}

function pinCurrentLocation() {
  if (!navigator.geolocation) {
    locationStatus.textContent =
      "Location access is unavailable in this browser. Use an HTTPS page and a supported browser.";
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
      const destination = findPlace(toSelect.value);
      if (parkingSearchActive && destination) {
        findParkingSpaces();
        locationStatus.textContent =
          `Parking pins remain visible around Baguio, centered near your location. Your route destination remains ${destination.n}.`;
      } else {
        updateMapForSelection();
        locationStatus.textContent =
          "Your current location is pinned, and the map route is updated.";
      }
    },
    (error) => {
      locateMeButton.disabled = false;
      const errorMessages = {
        1: "Location permission was denied. Allow location access in your browser and try again.",
        2: "Your location could not be determined. Check that location services are enabled.",
        3: "The location request timed out. Try again.",
      };
      locationStatus.textContent =
        errorMessages[error.code] ||
        "Unable to determine your location. Please try again.";
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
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
findParkingButton.addEventListener("click", findParkingSpaces);
if (parkingNav) {
  parkingNav.addEventListener("click", () => {
    window.setTimeout(findParkingSpaces, 0);
  });
}

pickPlace("burnham");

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
