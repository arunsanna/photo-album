import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Photo API
export const getPhotos = async (albumId = null) => {
  try {
    const url = albumId ? `${API_URL}/photos?albumId=${albumId}` : `${API_URL}/photos`;
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error('Error fetching photos:', error);
    throw error;
  }
};

export const getPhoto = async (photoId) => {
  try {
    const response = await axios.get(`${API_URL}/photos/${photoId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching photo:', error);
    throw error;
  }
};

export const uploadPhoto = async (formData) => {
  try {
    const response = await axios.post(`${API_URL}/photos`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error uploading photo:', error);
    throw error;
  }
};

export const deletePhoto = async (photoId) => {
  try {
    const response = await axios.delete(`${API_URL}/photos/${photoId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting photo:', error);
    throw error;
  }
};

export const searchPhotos = async (query) => {
  try {
    const response = await axios.get(`${API_URL}/search?q=${encodeURIComponent(query)}`);
    return response.data;
  } catch (error) {
    console.error('Error searching photos:', error);
    throw error;
  }
};

export const sharePhoto = async (photoId) => {
  try {
    const response = await axios.post(`${API_URL}/photos/${photoId}/share`);
    return response.data;
  } catch (error) {
    console.error('Error sharing photo:', error);
    throw error;
  }
};

// Album API
export const getAlbums = async () => {
  try {
    const response = await axios.get(`${API_URL}/albums`);
    return response.data;
  } catch (error) {
    console.error('Error fetching albums:', error);
    throw error;
  }
};

export const getAlbum = async (albumId) => {
  try {
    const response = await axios.get(`${API_URL}/albums/${albumId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching album:', error);
    throw error;
  }
};

export const createAlbum = async (name) => {
  try {
    const response = await axios.post(`${API_URL}/albums`, { name });
    return response.data;
  } catch (error) {
    console.error('Error creating album:', error);
    throw error;
  }
};

export const deleteAlbum = async (albumId) => {
  try {
    const response = await axios.delete(`${API_URL}/albums/${albumId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting album:', error);
    throw error;
  }
};

export const addPhotoToAlbum = async (albumId, photoId) => {
  try {
    const response = await axios.post(`${API_URL}/albums/${albumId}/photos/${photoId}`);
    return response.data;
  } catch (error) {
    console.error('Error adding photo to album:', error);
    throw error;
  }
};

export const removePhotoFromAlbum = async (albumId, photoId) => {
  try {
    const response = await axios.delete(`${API_URL}/albums/${albumId}/photos/${photoId}`);
    return response.data;
  } catch (error) {
    console.error('Error removing photo from album:', error);
    throw error;
  }
};
