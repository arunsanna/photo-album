import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchPhotos } from '../api';

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!query) {
        setPhotos([]);
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        const data = await searchPhotos(query);
        setPhotos(data);
        setError(null);
      } catch (err) {
        console.error('Error searching photos:', err);
        setError('Failed to search photos. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [query]);

  if (loading) {
    return <div className="loading-container">Searching photos...</div>;
  }

  if (error) {
    return <div className="error-container">{error}</div>;
  }

  if (!query) {
    return <div className="empty-search glass-card">Please enter a search term</div>;
  }

  return (
    <div className="search-results-container">
      <h2>Search Results for "{query}"</h2>
      
      {photos.length === 0 ? (
        <div className="no-results glass-card">No photos found matching your search</div>
      ) : (
        <div className="photo-grid">
          {photos.map(photo => (
            <div key={photo.id} className="photo-card glass-card">
              <Link to={`/photo/${photo.id}`}>
                <div className="photo-thumbnail">
                  <img src={photo.thumbnailUrl} alt={photo.title} />
                </div>
                <div className="photo-info">
                  <h3>{photo.title}</h3>
                  <div className="photo-tags">
                    {photo.tags && photo.tags.map(tag => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                  </div>
                  <div className="photo-date">
                    {new Date(photo.uploadDate).toLocaleDateString()}
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Search;
