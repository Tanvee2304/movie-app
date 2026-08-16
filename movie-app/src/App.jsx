import { useState, useEffect } from 'react';
import { useDebounce } from 'react-use';

import Search from './components/Search.jsx';
import MovieCard from './components/MovieCard.jsx';
import Spinner from './components/Spinner.jsx';
import MovieModal from './components/MovieModal.jsx';
import { updateSearchCount, getTrendingMovies } from './appwrite.js';

// ─── TMDB API config ──────────────────────────────────────────────────────────
const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`,
  },
};

// ─── App ──────────────────────────────────────────────────────────────────────
const App = () => {
  // ── State ──
  const [searchTerm, setSearchTerm]           = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  const [movies, setMovies]                   = useState([]);
  const [isLoading, setIsLoading]             = useState(false);
  const [errorMessage, setErrorMessage]       = useState('');

  const [trendingMovies, setTrendingMovies]   = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(false);
  const [trendingError, setTrendingError]     = useState('');

  const [selectedMovie, setSelectedMovie]     = useState(null);

  // ── Debounce the search input (500 ms) ──
  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm]);

  // ── Fetch movies from TMDB ──
  const fetchMovies = async (query = '') => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const endpoint = query
        ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
        : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;

      const response = await fetch(endpoint, API_OPTIONS);
      if (!response.ok) throw new Error('Failed to fetch movies');

      const data = await response.json();

      if (data.Response === 'False') {
        setErrorMessage(data.Error || 'Failed to fetch movies');
        setMovies([]);
        return;
      }

      setMovies(data.results || []);

      // Track search in Appwrite when a user searches and gets results
      if (query && data.results?.length > 0) {
        await updateSearchCount(query, data.results[0]);
      }
    } catch (error) {
      console.error('Error fetching movies:', error);
      setErrorMessage('Error fetching movies. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  // ── Fetch trending movies from Appwrite ──
  const loadTrendingMovies = async () => {
    setTrendingLoading(true);
    setTrendingError('');
    try {
      const data = await getTrendingMovies();
      setTrendingMovies(data);
    } catch (error) {
      console.error('Error fetching trending movies:', error);
      setTrendingError('Could not load trending movies.');
    } finally {
      setTrendingLoading(false);
    }
  };

  // ── Re-fetch when debounced search term changes ──
  useEffect(() => {
    fetchMovies(debouncedSearchTerm);
  }, [debouncedSearchTerm]);

  // ── Load trending once on mount ──
  useEffect(() => {
    loadTrendingMovies();
  }, []);

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <main>
      {/* Decorative grid / glow background */}
      <div className="pattern" aria-hidden="true" />

      <div className="wrapper">
        {/* ── Hero header ── */}
        <header className="hero-header">
          <img src="/hero-bg.png" alt="" className="hero-img" aria-hidden="true" />

          <h1>
            Find <span className="text-gradient">Movies</span><br />
            You'll Enjoy<br />
            Without the Hassle
          </h1>
          <p>Search millions of films. Discover what's trending. No algorithm needed.</p>

          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>

        {/* ── Trending section ── */}
        {!searchTerm && (
          <section className="trending">
            <h2 className="section-title">🔥 Trending Now</h2>

            {trendingLoading && (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                Loading trending…
              </p>
            )}

            {trendingError && (
              <p className="error-text">{trendingError}</p>
            )}

            {!trendingLoading && !trendingError && trendingMovies.length > 0 && (
              <ul className="trending-list">
                {trendingMovies.map((movie, index) => (
                  <li key={movie.$id} className="trending-card">
                    <span className="trending-rank">{index + 1}</span>
                    <img
                      src={movie.poster_url || '/no-movie.png'}
                      alt={movie.search_term}
                      loading="lazy"
                    />
                  </li>
                ))}
              </ul>
            )}

            {!trendingLoading && !trendingError && trendingMovies.length === 0 && (
              <p className="empty-text">
                No trending data yet — start searching for movies!
              </p>
            )}
          </section>
        )}

        {/* ── All / Search results ── */}
        <section className="all-movies">
          <h2 className="section-title">
            {searchTerm ? `Results for "${searchTerm}"` : 'All Movies'}
          </h2>

          {isLoading && <Spinner />}

          {!isLoading && errorMessage && (
            <p className="error-text">{errorMessage}</p>
          )}

          {!isLoading && !errorMessage && movies.length === 0 && (
            <p className="empty-text">No movies found. Try a different search.</p>
          )}

          {!isLoading && !errorMessage && movies.length > 0 && (
            <ul className="movies-grid">
              {movies.map((movie) => (
                <li key={movie.id} onClick={() => setSelectedMovie(movie)} style={{ cursor: 'pointer' }}>
                  <MovieCard movie={movie} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* ── Movie detail modal ── */}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </main>
  );
};

export default App;
