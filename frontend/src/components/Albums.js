import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAlbums, createAlbum, getPhotos } from '../api';

const Albums = () => {
  const [albums, setAlbums] = useState([]);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAlbums = async () => {
      try {
        setLoading(true);
        const data = await getAlbums();
        
        // For each album, try to get a cover photo
        const albumsWithCovers = await Promise.all(data.map(async (album) => {
          try {
            const photos = await getPhotos(album.id);
            const coverPhoto = photos.length > 0 ? photos[0] : null;
            return {
              ...album,
              coverUrl: coverPhoto ? coverPhoto.thumbnailUrl : null
            };
          } catch (err) {
            console.error(`Error fetching cover for album ${album.id}:`, err);
            return {
              ...album,
              coverUrl: null
            };
          }
        }));
        
        setAlbums(albumsWithCovers);
        setError(null);
      } catch (err) {
        console.error('Error fetching albums:', err);
        setError('Failed to load albums. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchAlbums();
  }, []);

  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    if (newAlbumName.trim()) {
      try {
        const newAlbum = await createAlbum(newAlbumName);
        setAlbums([...albums, { ...newAlbum, coverUrl: null }]);
        setNewAlbumName('');
        setShowCreateForm(false);
      } catch (err) {
        console.error('Error creating album:', err);
        alert('Failed to create album. Please try again.');
      }
    }
  };

  if (loading) {
    return <div className="loading-container">Loading albums...</div>;
  }

  if (error) {
    return <div className="error-container">{error}</div>;
  }

  return (
    <div className="albums-container">
      <div className="albums-header">
        <h2>My Albums</h2>
        <button 
          className="create-album-btn"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          {showCreateForm ? 'Cancel' : 'Create Album'}
        </button>
      </div>

      {showCreateForm && (
        <div className="create-album-form glass-card">
          <form onSubmit={handleCreateAlbum}>
            <input
              type="text"
              placeholder="Album name"
              value={newAlbumName}
              onChange={(e) => setNewAlbumName(e.target.value)}
              required
            />
            <button type="submit">Create</button>
          </form>
        </div>
      )}

      {albums.length === 0 ? (
        <div className="empty-container glass-card">
          <h3>No albums found</h3>
          <p>Create your first album to organize your photos!</p>
        </div>
      ) : (
        <div className="albums-grid">
          {albums.map(album => (
            <div 
              key={album.id} 
              className="album-card glass-card"
              onClick={() => navigate(`/albums/${album.id}`)}
            >
              <div className="album-cover">
                {album.coverUrl ? (
                  <img src={album.coverUrl} alt={album.name} />
                ) : (
                  <div className="empty-cover">No Photos</div>
                )}
              </div>
              <div className="album-info">
                <h3>{album.name}</h3>
                <p>{album.photoCount} photos</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Albums;
