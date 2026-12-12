import React, { useState, useEffect } from 'react';
import './App.css';

// এখানে তোমার OMDb API Key বসাও
const API_KEY = 'YOUR_OMDB_API_KEY';
const FALLBACK_POSTER = 'https://via.placeholder.com/300x440?text=No+Poster';

export default function App() {
  const [query, setQuery] = useState('Batman');
  const [debouncedQuery, setDebouncedQuery] = useState('Batman');
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Favorites & View Mode
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('favoriteMovies');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeTab, setActiveTab] = useState('search'); // 'search' | 'favorites'

  // Movie Details Modal
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Debouncing search input (500ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [query]);

  // Save favorites to localStorage
  useEffect(() => {
    localStorage.setItem('favoriteMovies', JSON.stringify(favorites));
  }, [favorites]);

  // Fetch movies from OMDb API
  useEffect(() => {
    if (!debouncedQuery) {
      setMovies([]);
      setTotalResults(0);
      setError('');
      return;
    }

    const fetchMovies = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(
          `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(
            debouncedQuery
          )}&page=${page}`
        );
        const data = await res.json();

        if (data.Response === 'True') {
          setMovies(data.Search);
          setTotalResults(Number(data.totalResults));
        } else {
          setMovies([]);
          setTotalResults(0);
          setError(data.Error || 'No movies found.');
        }
      } catch (err) {
        setError('Network error. Please check your internet connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [debouncedQuery, page]);

  // Fetch single movie details + ratings
  const handleSelectMovie = async (imdbID) => {
    setDetailsLoading(true);
    setSelectedMovie({ loading: true });
    try {
      const res = await fetch(
        `https://www.omdbapi.com/?apikey=${API_KEY}&i=${imdbID}&plot=full`
      );
      const data = await res.json();
      if (data.Response === 'True') {
        setSelectedMovie(data);
      } else {
        setSelectedMovie(null);
        setError(data.Error || 'Could not load movie details.');
      }
    } catch {
      setSelectedMovie(null);
      setError('Failed to load movie details.');
    } finally {
      setDetailsLoading(false);
    }
  };

  // Toggle favorite
  const toggleFavorite = (movie, e) => {
    if (e) e.stopPropagation();
    const exists = favorites.some((fav) => fav.imdbID === movie.imdbID);
    if (exists) {
      setFavorites(favorites.filter((fav) => fav.imdbID !== movie.imdbID));
    } else {
      setFavorites([
        {
          imdbID: movie.imdbID,
          Title: movie.Title,
          Year: movie.Year,
          Type: movie.Type,
          Poster: movie.Poster,
        },
        ...favorites,
      ]);
    }
  };

  const isFavorite = (imdbID) => favorites.some((fav) => fav.imdbID === imdbID);
  const totalPages = Math.ceil(totalResults / 10);
  const displayedMovies = activeTab === 'search' ? movies : favorites;

  return (
    <div className="movie-app">
      <header className="movie-header">
        <div>
          <h1>Movie Search App</h1>
          <p>Search movies, view ratings & details, and save your favorites</p>
        </div>
        <div className="tab-buttons">
          <button
            className={activeTab === 'search' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('search')}
          >
            Search
          </button>
          <button
            className={activeTab === 'favorites' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('favorites')}
          >
            Favorites ({favorites.length})
          </button>
        </div>
      </header>

      {activeTab === 'search' && (
        <div className="search-section">
          <input
            type="text"
            placeholder="Search movies (e.g., Avengers, Inception, Spider-Man)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {totalResults > 0 && !loading && (
            <span className="result-count">
              Found {totalResults} results (Page {page} of {totalPages})
            </span>
          )}
        </div>
      )}

      {activeTab === 'search' && loading && (
        <div className="status-box">
          <div className="spinner"></div>
          <p>Searching movies...</p>
        </div>
      )}

      {activeTab === 'search' && error && !loading && (
        <div className="error-box">{error}</div>
      )}

      {activeTab === 'favorites' && favorites.length === 0 && (
        <div className="status-box">
          <p>No favorite movies yet. Click the heart button on any movie to add it!</p>
        </div>
      )}

      {!loading && displayedMovies.length > 0 && (
        <div className="movie-grid">
          {displayedMovies.map((movie) => (
            <div
              key={movie.imdbID}
              className="movie-card"
              onClick={() => handleSelectMovie(movie.imdbID)}
            >
              <div className="poster-wrap">
                <img
                  src={movie.Poster !== 'N/A' ? movie.Poster : FALLBACK_POSTER}
                  alt={movie.Title}
                />
                <button
                  className={`fav-btn ${isFavorite(movie.imdbID) ? 'saved' : ''}`}
                  onClick={(e) => toggleFavorite(movie, e)}
                  title={isFavorite(movie.imdbID) ? 'Remove from Favorites' : 'Add to Favorites'}
                >
                  {isFavorite(movie.imdbID) ? '❤️' : '🤍'}
                </button>
              </div>
              <div className="movie-info">
                <h3>{movie.Title}</h3>
                <p>
                  {movie.Year} • <span className="type-badge">{movie.Type}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {activeTab === 'search' && totalPages > 1 && !loading && (
        <div className="pagination">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Previous
          </button>
          <span>
            Page <strong>{page}</strong> of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next →
          </button>
        </div>
      )}

      {/* Movie Details Modal */}
      {selectedMovie && (
        <div className="modal-overlay" onClick={() => setSelectedMovie(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedMovie(null)}>
              ✕
            </button>

            {detailsLoading || selectedMovie.loading ? (
              <div className="status-box">
                <div className="spinner"></div>
                <p>Loading movie details...</p>
              </div>
            ) : (
              <div className="details-layout">
                <img
                  src={selectedMovie.Poster !== 'N/A' ? selectedMovie.Poster : FALLBACK_POSTER}
                  alt={selectedMovie.Title}
                  className="details-poster"
                />
                <div className="details-info">
                  <h2>{selectedMovie.Title}</h2>
                  <p className="details-meta">
                    {selectedMovie.Year} • {selectedMovie.Rated} • {selectedMovie.Runtime}
                  </p>
                  <p className="details-genre">{selectedMovie.Genre}</p>

                  {/* Ratings */}
                  <div className="ratings-box">
                    <div className="rating-pill imdb">
                      ⭐ IMDb: <strong>{selectedMovie.imdbRating}/10</strong>
                    </div>
                    {selectedMovie.Ratings?.map((r) => (
                      <div key={r.Source} className="rating-pill">
                        {r.Source}: <strong>{r.Value}</strong>
                      </div>
                    ))}
                  </div>

                  <p className="details-plot">{selectedMovie.Plot}</p>
                  <p className="details-crew">
                    <strong>Director:</strong> {selectedMovie.Director}
                  </p>
                  <p className="details-crew">
                    <strong>Actors:</strong> {selectedMovie.Actors}
                  </p>

                  <button
                    className={`fav-action-btn ${isFavorite(selectedMovie.imdbID) ? 'saved' : ''}`}
                    onClick={() => toggleFavorite(selectedMovie)}
                  >
                    {isFavorite(selectedMovie.imdbID)
                      ? '❤️ Remove from Favorites'
                      : '🤍 Add to Favorites'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}