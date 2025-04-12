require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const Minio = require('minio');
const { v4: uuidv4 } = require('uuid');
const sharp = require('sharp');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Initialize express app
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Configure Minio client
const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT || 'minio',
  port: parseInt(process.env.MINIO_PORT || '9000'),
  useSSL: false,
  accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
  secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin'
});

// Configure multer for file uploads
const upload = multer({ 
  dest: os.tmpdir(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// In-memory database for demo purposes
// In a production app, this would be replaced with a real database
const db = {
  photos: [],
  albums: [
    { id: 'album-1', name: 'Nature', photoCount: 0 },
    { id: 'album-2', name: 'Travel', photoCount: 0 },
    { id: 'album-3', name: 'Family', photoCount: 0 }
  ]
};

// Helper function to generate thumbnail
async function generateThumbnail(filePath, fileName) {
  const thumbnailPath = path.join(os.tmpdir(), `thumb-${fileName}`);
  await sharp(filePath)
    .resize(300, 200, { fit: 'inside' })
    .toFile(thumbnailPath);
  return thumbnailPath;
}

// API Routes

// Get all photos
app.get('/api/photos', (req, res) => {
  const albumId = req.query.albumId;
  let result = db.photos;
  
  if (albumId) {
    result = result.filter(photo => photo.albumId === albumId);
  }
  
  res.json(result);
});

// Get photo by ID
app.get('/api/photos/:id', (req, res) => {
  const photo = db.photos.find(p => p.id === req.params.id);
  if (!photo) {
    return res.status(404).json({ error: 'Photo not found' });
  }
  res.json(photo);
});

// Upload photo
app.post('/api/photos', upload.single('photo'), async (req, res) => {
  try {
    const { title, description, albumId } = req.body;
    const tags = req.body.tags ? req.body.tags.split(',').map(tag => tag.trim()) : [];
    
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const fileId = uuidv4();
    const fileExtension = path.extname(req.file.originalname);
    const fileName = `${fileId}${fileExtension}`;
    const thumbnailName = `thumb-${fileId}${fileExtension}`;
    
    // Generate thumbnail
    const thumbnailPath = await generateThumbnail(req.file.path, fileName);
    
    // Upload original to Minio
    await minioClient.fPutObject('photos', fileName, req.file.path);
    
    // Upload thumbnail to Minio
    await minioClient.fPutObject('thumbnails', thumbnailName, thumbnailPath);
    
    // Get URLs
    const photoUrl = `/api/photos/file/${fileName}`;
    const thumbnailUrl = `/api/photos/thumbnail/${thumbnailName}`;
    
    // Create photo record
    const newPhoto = {
      id: fileId,
      title: title || req.file.originalname,
      description: description || '',
      fileName,
      thumbnailName,
      url: photoUrl,
      thumbnailUrl,
      albumId: albumId || null,
      tags,
      uploadDate: new Date().toISOString()
    };
    
    // Update album photo count if album is specified
    if (albumId) {
      const album = db.albums.find(a => a.id === albumId);
      if (album) {
        album.photoCount += 1;
      }
    }
    
    // Add to in-memory database
    db.photos.push(newPhoto);
    
    // Clean up temp files
    fs.unlinkSync(req.file.path);
    fs.unlinkSync(thumbnailPath);
    
    res.status(201).json(newPhoto);
  } catch (error) {
    console.error('Error uploading photo:', error);
    res.status(500).json({ error: 'Failed to upload photo' });
  }
});

// Serve photo file
app.get('/api/photos/file/:fileName', async (req, res) => {
  try {
    const fileName = req.params.fileName;
    const fileStream = await minioClient.getObject('photos', fileName);
    
    // Set appropriate content type
    const contentType = path.extname(fileName) === '.png' ? 'image/png' : 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    
    fileStream.pipe(res);
  } catch (error) {
    console.error('Error serving photo:', error);
    res.status(404).json({ error: 'Photo not found' });
  }
});

// Serve thumbnail
app.get('/api/photos/thumbnail/:fileName', async (req, res) => {
  try {
    const fileName = req.params.fileName;
    const fileStream = await minioClient.getObject('thumbnails', fileName);
    
    // Set appropriate content type
    const contentType = path.extname(fileName) === '.png' ? 'image/png' : 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    
    fileStream.pipe(res);
  } catch (error) {
    console.error('Error serving thumbnail:', error);
    res.status(404).json({ error: 'Thumbnail not found' });
  }
});

// Delete photo
app.delete('/api/photos/:id', async (req, res) => {
  try {
    const photoId = req.params.id;
    const photoIndex = db.photos.findIndex(p => p.id === photoId);
    
    if (photoIndex === -1) {
      return res.status(404).json({ error: 'Photo not found' });
    }
    
    const photo = db.photos[photoIndex];
    
    // Remove from Minio
    await minioClient.removeObject('photos', photo.fileName);
    await minioClient.removeObject('thumbnails', photo.thumbnailName);
    
    // Update album photo count if album is specified
    if (photo.albumId) {
      const album = db.albums.find(a => a.id === photo.albumId);
      if (album && album.photoCount > 0) {
        album.photoCount -= 1;
      }
    }
    
    // Remove from in-memory database
    db.photos.splice(photoIndex, 1);
    
    res.json({ message: 'Photo deleted successfully' });
  } catch (error) {
    console.error('Error deleting photo:', error);
    res.status(500).json({ error: 'Failed to delete photo' });
  }
});

// Search photos
app.get('/api/search', (req, res) => {
  const query = req.query.q?.toLowerCase();
  
  if (!query) {
    return res.status(400).json({ error: 'Search query is required' });
  }
  
  const results = db.photos.filter(photo => 
    photo.title.toLowerCase().includes(query) ||
    photo.description.toLowerCase().includes(query) ||
    photo.tags.some(tag => tag.toLowerCase().includes(query))
  );
  
  res.json(results);
});

// Get all albums
app.get('/api/albums', (req, res) => {
  res.json(db.albums);
});

// Get album by ID
app.get('/api/albums/:id', (req, res) => {
  const album = db.albums.find(a => a.id === req.params.id);
  if (!album) {
    return res.status(404).json({ error: 'Album not found' });
  }
  res.json(album);
});

// Create album
app.post('/api/albums', (req, res) => {
  const { name } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: 'Album name is required' });
  }
  
  const newAlbum = {
    id: `album-${uuidv4()}`,
    name,
    photoCount: 0
  };
  
  db.albums.push(newAlbum);
  res.status(201).json(newAlbum);
});

// Delete album
app.delete('/api/albums/:id', (req, res) => {
  const albumId = req.params.id;
  const albumIndex = db.albums.findIndex(a => a.id === albumId);
  
  if (albumIndex === -1) {
    return res.status(404).json({ error: 'Album not found' });
  }
  
  // Remove album from photos (but don't delete the photos)
  db.photos.forEach(photo => {
    if (photo.albumId === albumId) {
      photo.albumId = null;
    }
  });
  
  // Remove album
  db.albums.splice(albumIndex, 1);
  
  res.json({ message: 'Album deleted successfully' });
});

// Add photo to album
app.post('/api/albums/:albumId/photos/:photoId', (req, res) => {
  const { albumId, photoId } = req.params;
  
  const album = db.albums.find(a => a.id === albumId);
  if (!album) {
    return res.status(404).json({ error: 'Album not found' });
  }
  
  const photo = db.photos.find(p => p.id === photoId);
  if (!photo) {
    return res.status(404).json({ error: 'Photo not found' });
  }
  
  // If photo is already in another album, decrement that album's count
  if (photo.albumId && photo.albumId !== albumId) {
    const oldAlbum = db.albums.find(a => a.id === photo.albumId);
    if (oldAlbum && oldAlbum.photoCount > 0) {
      oldAlbum.photoCount -= 1;
    }
  }
  
  // Only increment if the photo wasn't already in this album
  if (photo.albumId !== albumId) {
    album.photoCount += 1;
  }
  
  photo.albumId = albumId;
  
  res.json({ message: 'Photo added to album successfully' });
});

// Remove photo from album
app.delete('/api/albums/:albumId/photos/:photoId', (req, res) => {
  const { albumId, photoId } = req.params;
  
  const album = db.albums.find(a => a.id === albumId);
  if (!album) {
    return res.status(404).json({ error: 'Album not found' });
  }
  
  const photo = db.photos.find(p => p.id === photoId);
  if (!photo) {
    return res.status(404).json({ error: 'Photo not found' });
  }
  
  if (photo.albumId === albumId) {
    photo.albumId = null;
    if (album.photoCount > 0) {
      album.photoCount -= 1;
    }
  }
  
  res.json({ message: 'Photo removed from album successfully' });
});

// Generate share link
app.post('/api/photos/:id/share', (req, res) => {
  const photoId = req.params.id;
  const photo = db.photos.find(p => p.id === photoId);
  
  if (!photo) {
    return res.status(404).json({ error: 'Photo not found' });
  }
  
  // In a real app, we would generate a unique token and store it
  // For this demo, we'll just use the photo ID
  const shareUrl = `/shared/${photoId}`;
  
  res.json({ shareUrl });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
