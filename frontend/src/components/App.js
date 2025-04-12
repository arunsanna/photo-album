import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import Albums from './Albums';
import PhotoGrid from './PhotoGrid';
import PhotoUpload from './PhotoUpload';
import PhotoDetail from './PhotoDetail';
import Search from './Search';

const App = () => {
  const [searchTerm, setSearchTerm] = useState('');
  
  return (
    <div className="app-container">
      <header className="glass-header">
        <div className="logo">
          <h1>Photo Album</h1>
        </div>
        <nav>
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/albums" className="nav-link">Albums</Link>
          <Link to="/upload" className="nav-link">Upload</Link>
        </nav>
        <div className="search-container">
          <input 
            type="text" 
            placeholder="Search photos..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <Link to={`/search?q=${searchTerm}`} className="search-button">
            Search
          </Link>
        </div>
      </header>
      
      <main className="content-container">
        <Routes>
          <Route path="/" element={<PhotoGrid />} />
          <Route path="/albums" element={<Albums />} />
          <Route path="/albums/:albumId" element={<PhotoGrid />} />
          <Route path="/photo/:photoId" element={<PhotoDetail />} />
          <Route path="/upload" element={<PhotoUpload />} />
          <Route path="/search" element={<Search />} />
        </Routes>
      </main>
      
      <footer className="glass-footer">
        <p>&copy; {new Date().getFullYear()} Photo Album App</p>
      </footer>
    </div>
  );
};

export default App;
