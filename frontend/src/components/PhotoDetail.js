import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getPhoto, deletePhoto, sharePhoto, getAlbum } from '../api';

const PhotoDetail = () => {
  const { photoId } = useParams();
  const navigate = useNavigate();
  const [photo, setPhoto] = useState(null);
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [shareUrl, setShareUrl] = useState('');
  const [showShareDialog, setShowShareDialog] = useState(false);

  useEffect(() => {
    const fetchPhoto = async () => {
      try {
        setLoading(true);
        const photoData = await getPhoto(photoId);
        setPhoto(photoData);
        
        // If photo belongs to an album, fetch album details
        if (photoData.albumId) {
          try {
            const albumData = await getAlbum(photoData.albumId);
            setAlbum(albumData);
          } catch (err) {
            console.error('Error fetching album:', err);
            // Non-critical error, don't set main error state
          }
        }
        
        setError(null);
      } catch (err) {
        console.error('Error fetching photo:', err);
        setError('Failed to load photo. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPhoto();
  }, [photoId]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this photo?')) {
      try {
        await deletePhoto(photoId);
        navigate('/');
      } catch (err) {
        console.error('Error deleting photo:', err);
        alert('Failed to delete photo. Please try again.');
      }
    }
  };

  const handleShare = async () => {
    if (!showShareDialog) {
      try {
        const shareData = await sharePhoto(photoId);
        // Construct full URL for sharing
        const baseUrl = window.location.origin;
        setShareUrl(`${baseUrl}${shareData.shareUrl}`);
        setShowShareDialog(true);
      } catch (err) {
        console.error('Error generating share link:', err);
        alert('Failed to generate share link. Please try again.');
      }
    } else {
      setShowShareDialog(false);
    }
  };

  const copyShareUrl = () => {
    navigator.clipboard.writeText(shareUrl);
    alert('Share URL copied to clipboard!');
  };

  if (loading) {
    return <div className="loading-container">Loading photo...</div>;
  }

  if (error) {
    return <div className="error-container">{error}</div>;
  }

  if (!photo) {
    return <div className="error-container">Photo not found</div>;
  }

  return (
    <div className="photo-detail-container">
      <div className="photo-detail glass-card">
        <div className="photo-detail-header">
          <h2>{photo.title}</h2>
          <div className="photo-actions">
            <button className="share-btn" onClick={handleShare}>Share</button>
            <button className="delete-btn" onClick={handleDelete}>Delete</button>
          </div>
        </div>
        
        <div className="photo-image-container">
          <img src={photo.url} alt={photo.title} className="photo-full-image" />
        </div>
        
        <div className="photo-metadata">
          <div className="photo-tags">
            {photo.tags && photo.tags.map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
          <div className="photo-date">
            Uploaded on {new Date(photo.uploadDate).toLocaleDateString()}
          </div>
          {photo.albumId && (
            <div className="photo-album">
              Album: <Link to={`/albums/${photo.albumId}`}>{album ? album.name : photo.albumId}</Link>
            </div>
          )}
          {photo.description && (
            <div className="photo-description">
              <p>{photo.description}</p>
            </div>
          )}
        </div>
        
        {showShareDialog && (
          <div className="share-dialog glass-card">
            <h3>Share this photo</h3>
            <div className="share-url-container">
              <input type="text" value={shareUrl} readOnly />
              <button onClick={copyShareUrl}>Copy</button>
            </div>
            <div className="share-options">
              <button className="share-option" onClick={() => window.open(`mailto:?subject=Check out this photo&body=${encodeURIComponent(shareUrl)}`)}>
                <span className="icon">📧</span> Email
              </button>
              <button className="share-option" onClick={() => window.open(`sms:?body=${encodeURIComponent(shareUrl)}`)}>
                <span className="icon">📱</span> Message
              </button>
              <button className="share-option" onClick={copyShareUrl}>
                <span className="icon">🔗</span> Copy Link
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PhotoDetail;
