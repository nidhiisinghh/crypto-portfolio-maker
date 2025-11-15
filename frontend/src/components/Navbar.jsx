import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, deleteDoc, doc, onSnapshot, query, orderBy, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase.jsx';
import './Navbar.css';
import AddProfile from './AddProfile.jsx';

function Navbar({ currentProfile, setCurrentProfile }) {
  const [profiles, setProfiles] = useState([]);
  const [firebaseError, setFirebaseError] = useState(null);
  const [showAddProfile, setShowAddProfile] = useState(false);

  // Real-time listener for profiles
  useEffect(() => {
    if (!db) {
      setFirebaseError('Firebase is not configured. Please check your .env file.');
      return;
    }

    try {
      const q = query(
        collection(db, 'profiles'), 
        orderBy('createdAt', 'desc')
      );
      const unsubscribe = onSnapshot(
        q,
        (querySnapshot) => {
          const profilesData = [];
          querySnapshot.forEach((doc) => {
            profilesData.push({ id: doc.id, ...doc.data() });
          });
          setProfiles(profilesData);
          
          // Check if current profile still exists
          if (currentProfile && !profilesData.find(p => p.id === currentProfile)) {
            // Current profile was deleted, switch to another or set to null
            if (profilesData.length > 0) {
              setCurrentProfile(profilesData[0].id);
            } else {
              setCurrentProfile(null);
            }
          }
          
          // Set first profile as current if none selected
          if (!currentProfile && profilesData.length > 0) {
            setCurrentProfile(profilesData[0].id);
          }
          
          setFirebaseError(null);
        },
        (error) => {
          console.error('Firebase error:', error);
          if (error.message && error.message.includes('blocked') || error.code === 'unavailable') {
            setFirebaseError('Firebase is being blocked by browser extension.');
          } else {
            setFirebaseError('Failed to load profiles.');
          }
        }
      );

      return () => unsubscribe();
    } catch (error) {
      console.error('Error setting up Firebase listener:', error);
      setFirebaseError('Firebase connection error.');
    }
  }, [setCurrentProfile]);

  const handleProfileSelect = (profileId) => {
    if (profileId && profileId !== '') {
      setCurrentProfile(profileId);
    }
  };


  const handleDeleteProfile = async (profileId) => {
    if (!db) {
      alert('Firebase is not configured. Please check your .env file.');
      return;
    }

    const profileToDelete = profiles.find(p => p.id === profileId);
    if (!profileToDelete) return;

    const confirmMessage = `Are you sure you want to delete the profile "${profileToDelete.name}"?\n\nThis will also delete all portfolio items associated with this profile. This action cannot be undone.`;
    
    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      // Delete all portfolio items associated with this profile
      const portfolioQuery = query(
        collection(db, 'portfolio'),
        where('profileId', '==', profileId)
      );
      const portfolioSnapshot = await getDocs(portfolioQuery);
      
      const deletePromises = [];
      portfolioSnapshot.forEach((portfolioDoc) => {
        deletePromises.push(deleteDoc(doc(db, 'portfolio', portfolioDoc.id)));
      });

      // Wait for all portfolio items to be deleted
      await Promise.all(deletePromises);

      // Delete the profile
      await deleteDoc(doc(db, 'profiles', profileId));

      // If the deleted profile was the current one, switch to another profile or set to null
      if (currentProfile === profileId) {
        const remainingProfiles = profiles.filter(p => p.id !== profileId);
        if (remainingProfiles.length > 0) {
          setCurrentProfile(remainingProfiles[0].id);
        } else {
          setCurrentProfile(null);
        }
      }

      setFirebaseError(null);
    } catch (error) {
      console.error('Error deleting profile:', error);
      let errorMessage = 'Failed to delete profile. ';
      if (error.message && error.message.includes('blocked')) {
        errorMessage += 'Firebase is being blocked by browser extension. Please disable ad blockers/privacy tools.';
      } else {
        errorMessage += error.message || 'Unknown error occurred.';
      }
      setFirebaseError(errorMessage);
      alert(errorMessage);
    }
  };

  const currentProfileData = profiles.find(p => p.id === currentProfile);

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <h1>📈 Cryps&Stocks</h1>
        </Link>
      </div>
      
      <div className="navbar-profiles">
        <div className="profile-selector">
          <label className="profile-label">Active Profile:</label>
          <select 
            className="profile-dropdown"
            value={currentProfile || ''}
            onChange={(e) => handleProfileSelect(e.target.value)}
            disabled={profiles.length === 0}
          >
            {profiles.length === 0 ? (
              <option value="">No profiles yet</option>
            ) : (
              profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.name}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="navbar-actions">
          <Link 
            to="/leaderboard"
            className="leaderboard-btn"
          >
            🏆 Leaderboard
          </Link>
          <button
            className="add-profile-btn"
            onClick={() => setShowAddProfile((s) => !s)}
            aria-expanded={showAddProfile}
            aria-controls="add-profile-form"
          >
            + Add Profile
          </button>
        </div>
      </div>

      {showAddProfile && (
        <div id="add-profile-form">
          <AddProfile
            isOpen={showAddProfile}
            onToggle={(v) => setShowAddProfile(!!v)}
            onProfileAdded={() => setShowAddProfile(false)}
          />
        </div>
      )}

      {currentProfileData && (
        <div className="current-profile-info">
          <div className="profile-info-content">
            <span className="profile-name">{currentProfileData.name}</span>
            {currentProfileData.email && (
              <span className="profile-email">{currentProfileData.email}</span>
            )}
          </div>
          <button
            className="delete-profile-btn"
            onClick={() => handleDeleteProfile(currentProfileData.id)}
            title={`Delete profile "${currentProfileData.name}"`}
          >
            🗑️
          </button>
        </div>
      )}

      {firebaseError && (
        <div className="navbar-error">
          ⚠️ {firebaseError}
        </div>
      )}
    </nav>
  );
}

export default Navbar;

