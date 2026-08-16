/**
 * MovieCard component
 * A purely presentational component – receives a TMDB movie object as a prop
 * and renders the poster, title, rating, language, and release year.
 */
const MovieCard = ({
  movie: {
    title,
    vote_average,
    poster_path,
    release_date,
    original_language,
  },
}) => {
  return (
    <div className="movie-card">
      <img
        src={
          poster_path
            ? `https://image.tmdb.org/t/p/w500${poster_path}`
            : '/no-movie.png'
        }
        alt={title}
        loading="lazy"
      />
      <div className="movie-card-body">
        <h3>{title}</h3>
        <div className="movie-card-meta">
          <span className="rating">
            <img src="/star.svg" alt="Rating star" />
            {vote_average ? vote_average.toFixed(1) : 'N/A'}
          </span>
          <span className="separator">•</span>
          <span className="lang-badge">{original_language}</span>
          <span className="separator">•</span>
          <span className="year">
            {release_date ? release_date.split('-')[0] : 'N/A'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
