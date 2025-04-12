import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAlbums, uploadPhoto } from '../api';

const PhotoUpload = () => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [albumId, setAlbumId] = useState('');
  const [tags, setTags] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAlbums = async () => {
      try {
        setLoading(true);
        const data = await getAlbums();
        setAlbums(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching albums:', err);
        setError('Failed to load albums. You can still upload without selecting an album.');
      } finally {
        setLoading(false);
      }
    };

    fetchAlbums();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files) {
      const fileArray = Array.from(e.target.files);
      setFiles(fileArray);
      
      // Auto-fill title with filename if only one file is selected
      if (fileArray.length === 1) {
        const fileName = fileArray[0].name.split('.')[0]; // Remove extension
        setTitle(fileName);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (files.length === 0) return;
    
    setUploading(true);
    let uploadedCount = 0;
    
    try {
      // Upload each file
      for (const file of files) {
        const formData = new FormData();
        formData.append('photo', file);
        formData.append('title', files.length === 1 ? title : file.name);
        formData.append('description', description);
        if (albumId) formData.append('albumId', albumId);
        if (tags) formData.append('tags', tags);
        
        await uploadPhoto(formData);
        
        uploadedCount++;
        setUploadProgress(Math.round((uploadedCount / files.length) * 100));
      }
      
      // Navigate to the album or home page after upload
      setTimeout(() => {
        if (albumId) {
          navigate(`/albums/${albumId}`);
        } else {
          navigate('/');
        }
      }, 1000);
    } catch (err) {
      console.error('Error uploading photos:', err);
      alert('Failed to upload one or more photos. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-container glass-card">
      <h2>Upload Photos</h2>
      
      <form onSubmit={handleSubmit} className="upload-form">
        <div className="form-group">
          <label htmlFor="file-upload" className="file-upload-label">
            {files.length > 0 ? `${files.length} files selected` : 'Select Photos'}
          </label>
          <input 
            type="file" 
            id="file-upload" 
            onChange={handleFileChange} 
            multiple 
            accept="image/*"
            disabled={uploading}
          />
        </div>
        
        {files.length === 1 && (
          <>
            <div className="form-group">
              <label htmlFor="title-input">Title</label>
              <input 
                type="text" 
                id="title-input" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Photo title"
                disabled={uploading}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="description-input">Description (optional)</label>
              <textarea 
                id="description-input" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a description..."
                disabled={uploading}
              />
            </div>
          </>
        )}
        
        <div className="form-group">
          <label htmlFor="album-select">Album (optional)</label>
          <select 
            id="album-select" 
            value={albumId} 
            onChange={(e) => setAlbumId(e.target.value)}
            disabled={uploading || loading}
          >
            <option value="">-- No Album --</option>
            {albums.map(album => (
              <option key={album.id} value={album.id}>{album.name}</option>
            ))}
          </select>
        </div>
        
        <div className="form-group">
          <label htmlFor="tags-input">Tags (comma separated)</label>
          <input 
            type="text" 
            id="tags-input" 
            value={tags} 
            onChange={(e) => setTags(e.target.value)}
            placeholder="nature, vacation, family"
            disabled={uploading}
          />
        </div>
        
        {uploading && (
          <div className="upload-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p>{uploadProgress}% uploaded</p>
          </div>
        )}
        
        <button 
          type="submit" 
          className="upload-button"
          disabled={uploading || files.length === 0}
        >
          {uploading ? 'Uploading...' : 'Upload Photos'}
        </button>
      </form>
    </div>
  );
};

export default PhotoUpload;
