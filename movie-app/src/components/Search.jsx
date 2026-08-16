/**
 * Search component
 * Renders the search input bar.
 * The actual state lives in App.jsx and is passed down as props.
 */
const Search = ({ searchTerm, setSearchTerm }) => {
  return (
    <div className="search">
      <div className="search-inner">
        <img src="/search.svg" alt="Search icon" />
        <input
          type="text"
          placeholder="Search through thousands of movies…"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Search movies"
        />
      </div>
    </div>
  );
};

export default Search;
