/**
 * MovieModal component
 * Displays full movie details in an overlay when a card is clicked.
 * Closes on backdrop click, close button, or Escape key.
 */
import { useEffect } from 'react';

const MovieModal = ({ movie, onClose }) => {
  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Prevent body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  if (!movie) return null;

  const {
    title,
    overview,
    poster_path,
    backdrop_path,
    vote_average,
    vote_count,
    release_date,
    original_language,
    popularity,
    genre_ids,
  } = movie;

  const posterUrl = poster_path
    ? `https://image.tmdb.org/t/p/w500${poster_path}`
    : '/no-movie.png';

  const backdropUrl = backdrop_path
    ? `https://image.tmdb.org/t/p/w780${backdrop_path}`
    : null;

  const year = release_date ? release_date.split('-')[0] : 'N/A';
  const rating = vote_average ? vote_average.toFixed(1) : 'N/A';

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>

        {/* Backdrop image at top */}
        {backdropUrl && (
          <div className="modal-backdrop-img" style={{ backgroundImage: `url(${backdropUrl})` }}>
            <div className="modal-backdrop-fade" />
          </div>
        )}

        {/* Close button */}
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>

        <div className="modal-body">
          {/* Poster */}
          <img src={posterUrl} alt={title} className="modal-poster" />

          {/* Info */}
          <div className="modal-info">
            <h2 className="modal-title">{title}</h2>

            <div className="modal-meta">
              <span className="modal-rating">
                ⭐ {rating}
                <span className="modal-votes">({vote_count?.toLocaleString()} votes)</span>
              </span>
              <span className="modal-pill">{year}</span>
              <span className="modal-pill">{original_language?.toUpperCase()}</span>
              <span className="modal-pill">🔥 {Math.round(popularity)}</span>
            </div>

            <p className="modal-overview">
              {overview || 'No description available for this movie.'}
            </p>

            <div className="modal-footer">
              <a
                href={`https://www.themoviedb.org/movie/${movie.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="modal-btn"
              >
                View on TMDB →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieModal;
