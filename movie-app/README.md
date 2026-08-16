# 🎬 MovieVerse

A modern React movie discovery app with a **real-time trending algorithm** — built from the JavaScript Mastery React crash course.

Users can browse and search millions of movies via the TMDB API. The more people search for a title, the higher it ranks in the "Trending Now" section, powered by Appwrite as a backend.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔍 Debounced search | Waits 500 ms after typing before calling the API — reduces load |
| 📈 Trending algorithm | Tracks real user searches in Appwrite; shows top 5 by count |
| 🎞 20 popular movies | Loaded on start via TMDB Discover endpoint |
| 🖼 Poster images | Full-resolution covers from TMDB's CDN |
| ⭐ Ratings + metadata | Vote average, language badge, release year per card |
| ⏳ Loading & error states | Spinner while fetching; graceful error messages |
| 📱 Fully responsive | Grid adapts from 1 column (mobile) to 5+ columns (desktop) |

---

## 🛠 Tech Stack

- **React 19** — component model, hooks (`useState`, `useEffect`)
- **Vite 6** — blazing-fast dev server and build tool
- **Tailwind CSS v4** — utility-first styling via Vite plugin
- **TMDB API** — movie data (posters, ratings, search)
- **Appwrite** — cloud database to store & count searches
- **react-use** — `useDebounce` hook

---

## 📁 Project Structure

```
movie-app/
├── public/
│   ├── hero-bg.png          # Hero section background (add your own)
│   ├── no-movie.png         # Fallback poster image (add your own)
│   ├── search.svg           # Search icon
│   └── star.svg             # Rating star icon
│
├── src/
│   ├── components/
│   │   ├── MovieCard.jsx    # Renders one movie (poster, title, meta)
│   │   ├── Search.jsx       # Controlled search input
│   │   └── Spinner.jsx      # Loading spinner
│   │
│   ├── App.jsx              # Root component — all state & data logic
│   ├── appwrite.js          # Appwrite SDK: updateSearchCount, getTrendingMovies
│   ├── index.css            # Global styles + Tailwind v4 import
│   └── main.jsx             # React DOM entry point
│
├── .env.local.example       # Environment variable template
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vite.config.js
```

---

## 🚀 Getting Started

### 1. Prerequisites

- Node.js ≥ 18 LTS — [nodejs.org](https://nodejs.org)
- A free [TMDB account](https://www.themoviedb.org/signup) for movie data
- A free [Appwrite Cloud account](https://cloud.appwrite.io) for the trending feature

---

### 2. Clone & Install

```bash
git clone <your-repo-url>
cd movie-app
npm install
```

---

### 3. Set up TMDB

1. Log in at [themoviedb.org](https://www.themoviedb.org)
2. Go to **Settings → API** and create an API key
3. Copy the **API Read Access Token** (the long Bearer token — not the short v3 key)

---

### 4. Set up Appwrite

1. Create a free project at [cloud.appwrite.io](https://cloud.appwrite.io)
2. In your project, go to **Databases → Create Database** → name it `movies`
3. Inside that database, **Create Collection** → name it `metrics`
4. Add these **Attributes** to the collection:

| Attribute | Type | Size | Required | Default |
|---|---|---|---|---|
| `search_term` | String | 1000 | ✅ | — |
| `count` | Integer | — | ❌ | `1` |
| `poster_url` | String | 2000 | ✅ | — |
| `movie_id` | Integer | — | ✅ | — |

5. Go to **Settings → Permissions** → Add role **Any** → check all permissions → **Update**
6. Go to **Overview** and copy the **Project ID**
7. Copy the **Database ID** and **Collection ID** from your database

---

### 5. Configure Environment Variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in your keys:

```env
VITE_TMDB_API_KEY=eyJhbGciOiJIUzI1NiJ9...   # TMDB Bearer token
VITE_APPWRITE_PROJECT_ID=676c...              # Appwrite project ID
VITE_APPWRITE_DATABASE_ID=676d...            # Appwrite database ID
VITE_APPWRITE_COLLECTION_ID=676e...          # Appwrite collection ID
```

> ⚠️ **Never commit `.env.local` to git.** It is already in `.gitignore`.

---

### 6. Add Required Images

Place these images in the `public/` folder:

| File | Description |
|---|---|
| `hero-bg.png` | Background image for the hero section (semi-transparent overlay) |
| `no-movie.png` | Fallback shown when a movie has no poster |

You can use any images you like, or export them from the Figma design file linked in the original course.

---

### 7. Run the App

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — the app loads immediately.

---

## 🏗 Build for Production

```bash
npm run build
```

This generates an optimized `dist/` folder. Upload its contents to any static host:

- **Hostinger** — File Manager → `public_html/` → upload contents of `dist/`
- **Vercel** — `vercel deploy`
- **Netlify** — drag and drop the `dist/` folder

---

## 🧠 Key React Concepts Used

### Controlled Input
The search input is a **controlled component** — its value always reflects the `searchTerm` state, and every keystroke updates state via `setSearchTerm`.

### Lifting State Up
`searchTerm` lives in `App.jsx` (not inside `Search.jsx`) so both the search input and the movie fetching logic share the same value.

### useEffect dependencies
- `[debouncedSearchTerm]` → re-fetches movies whenever the debounced value changes
- `[]` (empty) → loads trending movies only once on mount

### Debouncing
`useDebounce` from `react-use` delays updating `debouncedSearchTerm` by 500 ms. This prevents an API call on every single keystroke.

### Conditional rendering
Three patterns used throughout:
```jsx
// Ternary
{isLoading ? <Spinner /> : <MovieList />}

// Short-circuit
{errorMessage && <p>{errorMessage}</p>}

// Section toggle
{!searchTerm && <TrendingSection />}
```

### Props vs State
- **Props** — read-only inputs passed from parent to child (e.g. `movie` → `MovieCard`)
- **State** — mutable values that trigger re-renders when changed via their setter

---

## 🔧 How the Trending Algorithm Works

```
User types "Avengers"
        │
        ▼
useDebounce waits 500ms
        │
        ▼
fetchMovies("Avengers") called
        │
        ▼
TMDB returns results
        │
        ▼
updateSearchCount("Avengers", results[0])
        │
        ├── Document exists? → increment count + 1
        └── New term?        → create document with count = 1
        
On next page load:
getTrendingMovies() → top 5 by count DESC → shown in "Trending Now"
```

---

## 📝 Extending the App

Some ideas for next steps:

- **Pagination** — add a "Load More" button using TMDB's `page` param
- **Movie detail modal** — click a card to see full plot, cast, trailer
- **Genre filter** — use TMDB's `/genre/movie/list` endpoint
- **User auth** — add Appwrite Authentication to personalise lists
- **Watchlist** — let users save movies using Appwrite user preferences
- **Next.js migration** — convert to a full-stack app with SSR

---

## 📄 License

MIT — free to use, modify, and deploy.
