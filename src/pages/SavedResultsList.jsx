import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Toast from '../components/Toast'

export default function SavedResultsList() {
  const navigate = useNavigate()
  const [results, setResults] = useState([])
  const [notification, setNotification] = useState(null)
  const [confirmDeleteIndex, setConfirmDeleteIndex] = useState(null)

  useEffect(() => {
    const stored = localStorage.getItem('econskills-results')
    if (stored) {
      setResults(JSON.parse(stored))
    }
  }, [])

  const handleDelete = (index, e) => {
    if (e) e.stopPropagation();
    console.log('Final deletion confirmed for index:', index);
    
    try {
      const stored = JSON.parse(localStorage.getItem('econskills-results') || '[]');
      console.log('Stored results before deletion:', stored.length);
      
      const newResults = stored.filter((_, i) => i !== index);
      console.log('Results after filtering:', newResults.length);
      
      localStorage.setItem('econskills-results', JSON.stringify(newResults));
      setResults(newResults);
      setConfirmDeleteIndex(null);
      setNotification({ message: 'Result deleted successfully!', type: 'success' });
    } catch (err) {
      console.error('Delete error:', err);
      setNotification({ message: 'Failed to delete result.', type: 'error' });
    }
  };

  return (
    <div className="skill-page">
      <div className="skill-page-inner">
        <button className="back-btn" onClick={() => navigate('/')}>
          <span className="back-arrow">←</span>
          Back to Home
        </button>
        <h1 className="skill-page-title" style={{ marginBottom: '32px' }}>Saved Results</h1>
        
        {results.length === 0 ? (
          <p className="saved-empty" style={{ fontSize: '1.1rem' }}>No saved results yet.</p>
        ) : (
          <div className="saved-list">
            {results.map((result, index) => (
              <div 
                className="saved-item" 
                key={index} 
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}
              >
                <div 
                  className="saved-item-info"
                  onClick={() => {
                    console.log('Navigating to detail for index:', index);
                    navigate(`/saved/${index}`);
                  }}
                  style={{ cursor: 'pointer', flex: 1, paddingRight: '20px' }}
                >
                  <span className="saved-skill-name">{result.skillName || result.data}</span>
                  <span className="saved-date">
                    {new Date(result.timestamp).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                  <p className="saved-data">{result.data}</p>
                </div>
                {confirmDeleteIndex === index ? (
                  <div style={{ display: 'flex', gap: '8px', zIndex: 10, position: 'relative' }} onClick={(e) => e.stopPropagation()}>
                    <button
                      className="delete-btn confirm"
                      onClick={(e) => handleDelete(index, e)}
                    >
                      Confirm
                    </button>
                    <button
                      className="delete-btn cancel"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteIndex(null);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    className="delete-btn"
                    id={`delete-btn-${index}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDeleteIndex(index);
                    }}
                    title="Delete result"
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        {notification && (
          <Toast 
            message={notification.message} 
            type={notification.type} 
            onExited={() => setNotification(null)} 
          />
        )}
      </div>
    </div>
  )
}
