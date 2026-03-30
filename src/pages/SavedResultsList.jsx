import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Toast from '../components/Toast'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export default function SavedResultsList() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [results, setResults] = useState([])
  const [notification, setNotification] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  useEffect(() => {
    if (!user) return
    supabase
      .from('results')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setResults(data ?? []))
  }, [user])

  const handleDelete = async (id) => {
    const { error } = await supabase.from('results').delete().eq('id', id)
    if (error) {
      setNotification({ message: 'Failed to delete result.', type: 'error' })
    } else {
      setResults((prev) => prev.filter((r) => r.id !== id))
      setConfirmDeleteId(null)
      setNotification({ message: 'Result deleted successfully!', type: 'success' })
    }
  }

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
            {results.map((result) => (
              <div
                className="saved-item"
                key={result.id}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}
              >
                <div
                  className="saved-item-info"
                  onClick={() => navigate(`/saved/${result.id}`)}
                  style={{ cursor: 'pointer', flex: 1, paddingRight: '20px' }}
                >
                  <span className="saved-skill-name">{result.skill_name || result.data}</span>
                  <span className="saved-date">
                    {new Date(result.created_at).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                  <p className="saved-data">{result.data}</p>
                </div>
                {confirmDeleteId === result.id ? (
                  <div style={{ display: 'flex', gap: '8px', zIndex: 10, position: 'relative' }} onClick={(e) => e.stopPropagation()}>
                    <button className="delete-btn confirm" onClick={() => handleDelete(result.id)}>Confirm</button>
                    <button className="delete-btn cancel" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                  </div>
                ) : (
                  <button
                    className="delete-btn"
                    onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(result.id) }}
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
          <Toast message={notification.message} type={notification.type} onExited={() => setNotification(null)} />
        )}
      </div>
    </div>
  )
}
