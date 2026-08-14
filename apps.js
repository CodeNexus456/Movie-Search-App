
const OMDB_API_KEY = "fbeaabc7"; // <-- put your OMDb API key here
const OMDB_BASE_URL = "https://www.omdbapi.com/";

/* ---------------------------------------------------------
   2. DOM ELEMENT REFERENCES
   (demonstrates querySelector / getElementById)
   --------------------------------------------------------- */
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
const navLinkItems = document.querySelectorAll(".nav-link");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const chips = document.querySelectorAll(".chip");

const sectionTitle = document.getElementById("sectionTitle");
const resultCount = document.getElementById("resultCount");
const movieGrid = document.getElementById("movieGrid");

const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const errorMessage = document.getElementById("errorMessage");
const emptyState = document.getElementById("emptyState");
const emptyMessage = document.getElementById("emptyMessage");

const favoritesSection = document.getElementById("favoritesSection");
const favoritesGrid = document.getElementById("favoritesGrid");
const favEmptyState = document.getElementById("favEmptyState");
const favResultCount = document.getElementById("favResultCount");
const favCountBadge = document.getElementById("favCount");

const moviesSection = document.getElementById("movies");
const aboutSection = document.getElementById("about");

const modalOverlay = document.getElementById("modalOverlay");
const modalContent = document.getElementById("modalContent");
const modalClose = document.getElementById("modalClose");

const toast = document.getElementById("toast");

/* ---------------------------------------------------------
   3. APP STATE (variables & data types demonstration)
   --------------------------------------------------------- */
let currentMovies = [];          // Array of movie objects currently displayed
let favorites = loadFavorites(); // Array of favorite movie objects (from localStorage)
const DEFAULT_TERM = "Avengers"; // string
const POPULAR_TERMS = ["Avengers", "Inception", "Interstellar", "Batman"]; // array

/* =========================================================
   4. LOCALSTORAGE HELPERS (favorites persistence)
   ========================================================= */
function loadFavorites() {
  try {
    const stored = localStorage.getItem("movieAppFavorites");
    // JSON.parse converts the stored string back into an array of objects
    return stored ? JSON.parse(stored) : [];
  } catch (err) {
    console.error("Failed to load favorites from localStorage:", err);
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem("movieAppFavorites", JSON.stringify(favorites));
  } catch (err) {
    console.error("Failed to save favorites to localStorage:", err);
  }
}

const isFavorite = (imdbID) => favorites.some((movie) => movie.imdbID === imdbID);

function toggleFavorite(movie) {
  if (isFavorite(movie.imdbID)) {
    // Remove from favorites using filter (array method)
    favorites = favorites.filter((fav) => fav.imdbID !== movie.imdbID);
    showToast(`Removed "${movie.Title}" from favorites`);
  } else {
    // Add to favorites using spread operator to copy existing array
    favorites = [...favorites, movie];
    showToast(`Added "${movie.Title}" to favorites`);
  }
  saveFavorites();
  updateFavCountBadge();
  refreshFavoriteButtons();

  // If the favorites view is currently visible, re-render it
  if (!favoritesSection.classList.contains("hidden-section")) {
    renderFavorites();
  }
}

function updateFavCountBadge() {
  favCountBadge.textContent = favorites.length;
}

/* Sync the heart icon state on all currently rendered cards */
function refreshFavoriteButtons() {
  document.querySelectorAll(".movie-card__fav-btn").forEach((btn) => {
    const { id } = btn.dataset;
    btn.classList.toggle("active", isFavorite(id));
    btn.textContent = isFavorite(id) ? "♥" : "♡";
  });
}

/* =========================================================
   5. TOAST NOTIFICATION
   ========================================================= */
let toastTimer = null;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* =========================================================
   6. API HANDLING (fetch, async/await, try...catch)
   ========================================================= */

/**
 * Search movies by title using the OMDb API.
 * Demonstrates: async/await, fetch(), template literals, try/catch, JSON
 */
async function searchMovies(query) {
  if (OMDB_API_KEY === "YOUR_OMDB_API_KEY") {
    throw new Error(
      "Missing API key. Please add your OMDb API key in script.js (OMDB_API_KEY)."
    );
  }

  const url = `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(
    query
  )}&type=movie`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Network error: ${response.status}`);
  }

  const data = await response.json();

  // OMDb returns { Response: "False", Error: "Movie not found!" } on failure
  if (data.Response === "False") {
    return []; // Treat "not found" as an empty result set, not a hard error
  }

  return data.Search; // Array of basic movie objects
}

/**
 * Fetch full details for a single movie by IMDb ID.
 * Demonstrates: async/await, destructuring, try/catch
 */
async function getMovieDetails(imdbID) {
  const url = `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&i=${imdbID}&plot=full`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Network error: ${response.status}`);
  }

  const data = await response.json();

  if (data.Response === "False") {
    throw new Error(data.Error || "Movie details not found.");
  }

  return data;
}

/* Because OMDb's search endpoint returns limited fields, we enrich each
   result with full details (rating, genre, plot) for nicer cards.
   Promise.all lets us fetch them all concurrently. */
async function enrichMoviesWithDetails(basicResults) {
  const detailPromises = basicResults.map((movie) => getMovieDetails(movie.imdbID));
  const settled = await Promise.allSettled(detailPromises);

  // Keep only the successfully fetched entries
  return settled
    .filter((result) => result.status === "fulfilled")
    .map((result) => result.value);
}

/* =========================================================
   7. UI STATE HELPERS
   ========================================================= */
function showLoading(isLoading) {
  loadingState.hidden = !isLoading;
  if (isLoading) {
    errorState.hidden = true;
    emptyState.hidden = true;
    movieGrid.innerHTML = "";
  }
}

function showError(message) {
  errorState.hidden = false;
  errorMessage.textContent = message;
  emptyState.hidden = true;
  movieGrid.innerHTML = "";
  resultCount.textContent = "";
}

function showEmpty(message) {
  emptyState.hidden = false;
  emptyMessage.textContent = message;
  errorState.hidden = true;
  movieGrid.innerHTML = "";
  resultCount.textContent = "";
}

function hideStates() {
  errorState.hidden = true;
  emptyState.hidden = true;
  loadingState.hidden = true;
}

/* =========================================================
   8. RENDERING MOVIE CARDS (DOM manipulation, template literals)
   ========================================================= */

/**
 * Build the HTML string for a single movie card.
 * Demonstrates: destructuring, template literals, ternary/conditional logic
 */
function createMovieCardHTML(movie) {
  const {
    imdbID,
    Title = "Untitled",
    Year = "N/A",
    Type = "movie",
    Poster,
    imdbRating = "N/A",
    Genre = "N/A",
    Plot = "No description available.",
  } = movie;

  const posterSrc =
    Poster && Poster !== "N/A"
      ? Poster
      : "https://via.placeholder.com/300x445/1a1a29/6b6b7c?text=No+Poster";

  const favActive = isFavorite(imdbID) ? "active" : "";
  const heartIcon = isFavorite(imdbID) ? "♥" : "♡";

  return `
    <article class="movie-card" data-id="${imdbID}">
      <div class="movie-card__poster-wrap">
        <img class="movie-card__poster" src="${posterSrc}" alt="${Title} poster" loading="lazy" />
        <button class="movie-card__fav-btn ${favActive}" data-id="${imdbID}" title="Toggle favorite" aria-label="Toggle favorite">${heartIcon}</button>
        <span class="movie-card__rating">★ ${imdbRating}</span>
      </div>
      <div class="movie-card__body">
        <h3 class="movie-card__title">${Title}</h3>
        <div class="movie-card__meta">
          <span>${Year}</span>
          <span>${Type}</span>
        </div>
        <p class="movie-card__desc">${Plot}</p>
        <button class="movie-card__btn" data-id="${imdbID}">View Details</button>
      </div>
    </article>
  `;
}

/**
 * Render an array of movie objects into a target grid element.
 * Demonstrates: array methods (map/join), spread/rest via helper functions
 */
function renderMovieGrid(movies, targetGrid) {
  if (!movies || movies.length === 0) {
    targetGrid.innerHTML = "";
    return;
  }
  // .map() + .join("") builds one big HTML string from the array
  targetGrid.innerHTML = movies.map((movie) => createMovieCardHTML(movie)).join("");
}

/* =========================================================
   9. MAIN SEARCH FLOW
   ========================================================= */
async function handleSearch(term) {
  const query = term.trim();

  // Handle empty search input
  if (!query) {
    showToast("Please enter a movie title to search.");
    searchInput.focus();
    return;
  }

  sectionTitle.textContent = `Results for "${query}"`;
  moviesSection.scrollIntoView({ behavior: "smooth" });

  showLoading(true);

  try {
    const basicResults = await searchMovies(query);

    if (basicResults.length === 0) {
      showLoading(false);
      showEmpty(`No movies found for "${query}". Try a different title.`);
      currentMovies = [];
      return;
    }

    const detailedResults = await enrichMoviesWithDetails(basicResults);

    showLoading(false);
    hideStates();

    if (detailedResults.length === 0) {
      showEmpty(`No movies found for "${query}".`);
      currentMovies = [];
      return;
    }

    currentMovies = detailedResults;
    resultCount.textContent = `${detailedResults.length} result${
      detailedResults.length === 1 ? "" : "s"
    } found`;
    renderMovieGrid(detailedResults, movieGrid);
  } catch (err) {
    showLoading(false);
    showError(err.message || "Something went wrong while fetching movies.");
    // console.error(err);
  }
}

/* =========================================================
   10. MOVIE DETAILS MODAL
   ========================================================= */
function openModal(movie) {
  const {
    Title,
    Year,
    Poster,
    imdbRating,
    Genre,
    Director,
    Actors,
    Runtime,
    Language,
    Country,
    Plot,
    Awards,
    imdbID,
  } = movie;

  const posterSrc =
    Poster && Poster !== "N/A"
      ? Poster
      : "https://via.placeholder.com/300x445/1a1a29/6b6b7c?text=No+Poster";

  const favActive = isFavorite(imdbID) ? "Remove from Favorites" : "Add to Favorites";

  modalContent.innerHTML = `
    <img class="modal__poster" src="${posterSrc}" alt="${Title} poster" />
    <div class="modal__info">
      <h2 class="modal__title" id="modalTitle">${Title}</h2>
      <div class="modal__meta-row">
        <span>${Year}</span>
        <span>${Runtime || "N/A"}</span>
        <span class="modal__rating">★ ${imdbRating || "N/A"} / 10</span>
      </div>

      <div class="modal__section">
        <h4>Genre</h4>
        <p>${Genre || "N/A"}</p>
      </div>

      <div class="modal__section">
        <h4>Plot</h4>
        <p>${Plot || "No plot available."}</p>
      </div>

      <div class="modal__grid-2">
        <div class="modal__section">
          <h4>Director</h4>
          <p>${Director || "N/A"}</p>
        </div>
        <div class="modal__section">
          <h4>Actors</h4>
          <p>${Actors || "N/A"}</p>
        </div>
        <div class="modal__section">
          <h4>Language</h4>
          <p>${Language || "N/A"}</p>
        </div>
        <div class="modal__section">
          <h4>Country</h4>
          <p>${Country || "N/A"}</p>
        </div>
      </div>

      <div class="modal__section">
        <h4>Awards</h4>
        <p>${Awards || "N/A"}</p>
      </div>

      <div class="modal__actions">
        <button class="btn btn--primary" id="modalFavBtn" data-id="${imdbID}">${favActive}</button>
        <a class="btn btn--outline" href="https://www.imdb.com/title/${imdbID}" target="_blank" rel="noopener noreferrer">View on IMDb</a>
      </div>
    </div>
  `;

  modalOverlay.hidden = false;
  document.body.style.overflow = "hidden";

  // Attach favorite handler for the modal button
  document.getElementById("modalFavBtn").addEventListener("click", () => {
    toggleFavorite(movie);
    openModal(movie); // re-render modal to update button label
  });
}

function closeModal() {
  modalOverlay.hidden = true;
  document.body.style.overflow = "";
}

/* Find a movie object by imdbID across current results + favorites */
function findMovieById(imdbID) {
  return (
    currentMovies.find((m) => m.imdbID === imdbID) ||
    favorites.find((m) => m.imdbID === imdbID)
  );
}

/* =========================================================
   11. EVENT DELEGATION for dynamically created cards
   (single listener handles "View Details" & favorite clicks
   for both the search grid and the favorites grid)
   ========================================================= */
function handleGridClick(event) {
  const favBtn = event.target.closest(".movie-card__fav-btn");
  const detailsBtn = event.target.closest(".movie-card__btn");

  if (favBtn) {
    const movie = findMovieById(favBtn.dataset.id);
    if (movie) toggleFavorite(movie);
    return;
  }

  if (detailsBtn) {
    const movie = findMovieById(detailsBtn.dataset.id);
    if (movie) openModal(movie);
  }
}

movieGrid.addEventListener("click", handleGridClick);
favoritesGrid.addEventListener("click", handleGridClick);

/* =========================================================
   12. FAVORITES VIEW
   ========================================================= */
function renderFavorites() {
  if (favorites.length === 0) {
    favEmptyState.hidden = false;
    favoritesGrid.innerHTML = "";
    favResultCount.textContent = "";
    return;
  }
  favEmptyState.hidden = true;
  favResultCount.textContent = `${favorites.length} saved movie${
    favorites.length === 1 ? "" : "s"
  }`;
  renderMovieGrid(favorites, favoritesGrid);
}

/* =========================================================
   13. NAVIGATION / VIEW SWITCHING
   ========================================================= */
const views = {
  home: () => {
    moviesSection.classList.remove("hidden-section");
    favoritesSection.classList.add("hidden-section");
    aboutSection.classList.add("hidden-section");
    window.scrollTo({ top: 0, behavior: "smooth" });
  },
  movies: () => {
    moviesSection.classList.remove("hidden-section");
    favoritesSection.classList.add("hidden-section");
    aboutSection.classList.add("hidden-section");
    moviesSection.scrollIntoView({ behavior: "smooth" });
  },
  favorites: () => {
    moviesSection.classList.add("hidden-section");
    favoritesSection.classList.remove("hidden-section");
    aboutSection.classList.add("hidden-section");
    renderFavorites();
    favoritesSection.scrollIntoView({ behavior: "smooth" });
  },
  about: () => {
    moviesSection.classList.add("hidden-section");
    favoritesSection.classList.add("hidden-section");
    aboutSection.classList.remove("hidden-section");
    aboutSection.scrollIntoView({ behavior: "smooth" });
  },
};

function setActiveNavLink(view) {
  navLinkItems.forEach((link) => {
    link.classList.toggle("active", link.dataset.view === view);
  });
}

navLinkItems.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const { view } = link.dataset;
    views[view]?.();
    setActiveNavLink(view);
    // Close mobile menu after a link is tapped
    navLinks.classList.remove("open");
    navToggle.classList.remove("open");
  });
});

/* Mobile nav toggle */
navToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  navToggle.classList.toggle("open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

/* =========================================================
   14. SEARCH FORM EVENTS (submit, Enter key, clear, chips)
   ========================================================= */
searchForm.addEventListener("submit", (e) => {
  e.preventDefault(); // Prevent page reload on submit / Enter key
  handleSearch(searchInput.value);
});

searchInput.addEventListener("input", () => {
  clearSearchBtn.classList.toggle("visible", searchInput.value.length > 0);
});

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  clearSearchBtn.classList.remove("visible");
  searchInput.focus();
});

/* Popular search chips - each button carries a data-term attribute */
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const { term } = chip.dataset; // destructuring from dataset
    searchInput.value = term;
    handleSearch(term);
  });
});

/* =========================================================
   15. MODAL CLOSE EVENTS
   ========================================================= */
modalClose.addEventListener("click", closeModal);

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalOverlay.hidden) closeModal();
});

/* =========================================================
   16. INITIALIZATION
   ========================================================= */
function init() {
  document.getElementById("year").textContent = new Date().getFullYear();
  updateFavCountBadge();

  // Load a default set of popular movies on first visit
  handleSearch(DEFAULT_TERM);
}

init();