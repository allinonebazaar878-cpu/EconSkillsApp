import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import OLSResults from '../components/OLSResults'
import Toast from '../components/Toast'

export default function SavedResultDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [notification, setNotification] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('econskills-results')
    if (stored) {
      const results = JSON.parse(stored)
      const r = results[parseInt(id, 10)]
      if (r) {
        setResult(r)
      }
    }
  }, [id])

  if (!result) {
    return (
      <div className="skill-page">
        <div className="skill-page-inner">
          <button className="back-btn" onClick={() => navigate('/saved')}>
            <span className="back-arrow">←</span>
            Back to Saved Results
          </button>
          <h1>Result not found</h1>
        </div>
      </div>
    )
  }

  return (
    <div className="skill-page">
      <div className="skill-page-inner">
        <button className="back-btn" onClick={() => navigate('/saved')}>
          <span className="back-arrow">←</span>
          Back to Saved Results
        </button>
        <div className="skill-page-header">
          <div>
            <h1 className="skill-page-title">{result.skillName}</h1>
            <p className="skill-page-tagline">
              Saved on {new Date(result.timestamp).toLocaleDateString('en-US', {
                month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
              })}
            </p>
          </div>
          <div className="detail-actions" style={{ marginLeft: 'auto' }}>
            {!isDeleting ? (
              <button 
                className="delete-btn"
                onClick={() => setIsDeleting(true)}
              >
                Delete Result
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  className="delete-btn confirm"
                  onClick={() => {
                    try {
                      const stored = JSON.parse(localStorage.getItem('econskills-results') || '[]')
                      const newResults = stored.filter((_, i) => i !== parseInt(id, 10))
                      localStorage.setItem('econskills-results', JSON.stringify(newResults))
                      setNotification({ message: 'Result deleted successfully!', type: 'success' })
                      setTimeout(() => navigate('/saved'), 1500)
                    } catch (err) {
                      setNotification({ message: 'Failed to delete result.', type: 'error' })
                      setIsDeleting(false)
                    }
                  }}
                >
                  Confirm
                </button>
                <button 
                  className="delete-btn cancel"
                  onClick={() => setIsDeleting(false)}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Since old results might not have pairs saved, handle gracefully */}
        {!result.pairs ? (
          <div className="data-card">
            <h2 className="data-heading">Legacy Result</h2>
            <p>{result.data}</p>
            <p style={{ marginTop: '16px', color: '#717171' }}>
              Note: Full calculation details are not available for results saved before the latest update.
            </p>
          </div>
        ) : (
          <div className="data-section" id="data-section">
            <div className="data-card" style={{ marginBottom: '32px' }}>
              <h2 className="data-heading">
                Variables: <span className="data-var">{result.wizardData?.xVar || 'x'}</span> and <span className="data-var">{result.wizardData?.yVar || 'y'}</span>
              </h2>
              <p className="pairs-counter" style={{ padding: 0 }}>
                Calculated using {result.pairs.length} data pairs.
              </p>
            </div>

            <div className="pairs-table-wrapper" style={{ marginBottom: '32px' }}>
              <table className="pairs-table">
                <thead>
                  <tr>
                    <th>{result.wizardData?.xVar || 'x'}</th>
                    <th>{result.wizardData?.yVar || 'y'}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.pairs.map((pair, index) => (
                    <tr key={index}>
                      <td>{pair.x}</td>
                      <td>{pair.y}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <OLSResults pairs={result.pairs} wizardData={result.wizardData} />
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
