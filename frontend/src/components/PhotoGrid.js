import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPhotos } from '../api';

const PhotoGrid = () => {
  const { albumId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        setLoading(true);
        const data = await getPhotos(albumId);
        setPhotos(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching photos:', err);
        setError('Failed to load photos. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPhotos();
  }, [albumId]);

  if (loading) {
    return <div className="loading-container">Loading photos...</div>;
  }

  if (error) {
    return <div className="error-container">{error}</div>;
  }

  if (photos.length === 0) {
    return (
      <div className="empty-container glass-card">
        <h3>No photos found</h3>
        {albumId ? (
          <p>This album doesn't have any photos yet. Upload some photos to get started!</p>
        ) : (
          <p>You don't have any photos yet. Upload some photos to get started!</p>
        )}
        <Link to="/upload" className="upload-link">Upload Photos</Link>
      </div>
    );
  }

  return (
    <div className="photo-grid-container">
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
    </div>
  );
};

export default PhotoGrid;
