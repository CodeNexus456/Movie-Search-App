# 🎬 Movie Search App

A modern, responsive movie search application built with **pure HTML, CSS, and Vanilla JavaScript** — no frameworks, no libraries. It uses the free [OMDb API](https://www.omdbapi.com/) to search real movie data.

![No frameworks](https://img.shields.io/badge/frameworks-none-e50914)
![Vanilla JS](https://img.shields.io/badge/JavaScript-ES6%2B-f5c518)

## ✨ Features

- 🔍 Search movies by title with instant results
- 🎞️ Responsive movie card grid with posters, ratings, genre, and short descriptions
- 📖 Detailed movie modal (director, actors, runtime, language, country, plot, awards, IMDb link)
- ❤️ Add/remove favorites, persisted in `localStorage` across page refreshes
- 🔥 Popular search suggestion chips (Avengers, Inception, Interstellar, Batman)
- ⌨️ Search on button click or Enter key, plus a clear-search button
- 🌀 Loading spinner, error handling, and "no results" empty states
- 📱 Fully responsive navbar and layout (desktop, tablet, mobile)
- 🌙 Modern dark, movie-themed UI with smooth hover animations

## 📁 Project Structure

```text
movie-search-app/
│
├── index.html          # Semantic HTML structure
├── style.css            # Dark themed, responsive CSS
├── script.js             # Vanilla JS app logic (ES6+)
├── README.md
└── assets/
    └── images/           # (optional) local image assets
```

## 🔑 API Key Setup (Required)

This app uses the **OMDb API**, which requires a free API key.

1. Go to <https://www.omdbapi.com/apikey.aspx>
2. Choose the **FREE** tier (1,000 daily requests) and register with your email
3. Check your inbox for the activation link and click it to activate your key
4. Open `script.js` and find this line near the top:

   ```js
   const OMDB_API_KEY = "YOUR_OMDB_API_KEY"; // <-- put your OMDb API key here
   ```

5. Replace `"YOUR_OMDB_API_KEY"` with your actual key, e.g.:

   ```js
   const OMDB_API_KEY = "a1b2c3d4";
   ```

6. Save the file and reload `index.html` in your browser.

> ⚠️ Without a valid key, searches will show a friendly error message asking you to add one.

## ▶️ How to Run

No build tools or installs needed — it's plain static HTML/CSS/JS.

**Option 1 — Open directly**
Double-click `index.html` to open it in your browser.

**Option 2 — Local server (recommended)**
Some browsers restrict certain features when opening files directly (`file://`). Serve it locally instead:

```bash
# Using Python 3
python3 -m http.server 8000

# Then visit:
http://localhost:8000
```

Or with VS Code's **Live Server** extension: right-click `index.html` → "Open with Live Server".

## 🧠 JavaScript Concepts Demonstrated

- Variables (`const`, `let`) & data types (string, number, array, object, boolean)
- Regular & arrow functions
- Array methods: `map`, `filter`, `some`, `join`
- Object & array destructuring
- Spread operator (`[...favorites, movie]`)
- Template literals for dynamic HTML rendering
- `fetch()` with `async/await` and `try...catch` error handling
- `Promise.allSettled()` for concurrent API requests
- JSON parsing/serialization with `localStorage`
- DOM manipulation via `querySelector`, `getElementById`, `addEventListener`
- Event delegation for dynamically created elements
- Conditional (ternary) logic and loops

## 🖼️ Movie Card Contents

Each card shows: poster, title, release year, type, IMDb rating, short plot, genre, a **View Details** button, and a heart-shaped favorite toggle.

## 📋 Movie Details Modal

Clicking **View Details** opens a modal with: large poster, title, year, IMDb rating, genre, director, actors, runtime, language, country, full plot, awards, a link to the movie's IMDb page, and a close (✕) button.

## ❤️ Favorites

- Click the heart icon on any card (or "Add to Favorites" in the modal) to save a movie
- Visit the **Favorites** tab in the navbar to view all saved movies
- Favorites persist in your browser's `localStorage`, even after a refresh
- Click the heart again to remove a movie from favorites

## 🛠️ Customization Ideas

- Swap OMDb for [TMDB API](https://www.themoviedb.org/documentation/api) (update `searchMovies`/`getMovieDetails` accordingly)
- Add pagination for large result sets
- Add a genre/year filter bar
- Add a "Random Movie" discovery button

## 📄 License

Free to use for learning and personal projects.