import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import CreateProfile from './pages/CreateProfile.jsx';
import Leaderboard from './components/Leaderboard.jsx';
import NewsFeed from './pages/NewsFeed.jsx';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/create-profile" element={<CreateProfile />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/news" element={<NewsFeed />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

