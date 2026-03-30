import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import OLSResults from '../components/OLSResults'
import Toast from '../components/Toast'
import { supabase } from '../lib/supabase'

export default function SavedResultDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [notification, setNotification] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [pairsOpen, setPairsOpen] = useState(false)

  useEffect(() => {
    supabase
      .from('results')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data }) => setResult(data))
  }, [id])

  const handleDelete = async () => {
    const { error } = await supabase.from('results').delete().eq('id', id)
    if (error) {
      setNotification({ message: 'Failed to delete result.', type: 'error' })
      setIsDeleting(false)
    } else {
      setNotification({ message: 'Result deleted successfully!', type: 'success' })
      setTimeout(() => navigate('/saved'), 1500)
    }
  }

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
            <h1 className="skill-page-title">{result.skill_name}</h1>
            <p className="skill-page-tagline">
              Saved on {new Date(result.created_at).toLocaleDateString('en-US', {
                month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
              })}
            </p>
          </div>
          <div className="detail-actions" style={{ marginLeft: 'auto' }}>
            {!isDeleting ? (
              <button className="delete-btn" onClick={() => setIsDeleting(true)}>Delete Result</button>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="delete-btn confirm" onClick={handleDelete}>Confirm</button>
                <button className="delete-btn cancel" onClick={() => setIsDeleting(false)}>Cancel</button>
              </div>
            )}
          </div>
        </div>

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
                Variables: <span className="data-var">{result.wizard_data?.xVar || 'x'}</span> and <span className="data-var">{result.wizard_data?.yVar || 'y'}</span>
              </h2>
              <p className="pairs-counter" style={{ padding: 0 }}>
                Calculated using {result.pairs.length} data pairs.
              </p>
            </div>

            <div style={{ marginBottom: '32px' }}>
              <button
                onClick={() => setPairsOpen(!pairsOpen)}
                style={{
                  width: '100%', display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', background: '#f5f5f5', border: '1px solid #ebebeb',
                  borderRadius: pairsOpen ? '12px 12px 0 0' : '12px',
                  padding: '12px 18px', cursor: 'pointer',
                }}
              >
                <span style={{ fontWeight: 600, color: '#222222', fontSize: '0.95rem' }}>
                  Raw Data ({result.pairs.length} pairs)
                </span>
                <span style={{
                  fontSize: 13, color: '#717171',
                  transform: pairsOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.2s',
                }}>▼</span>
              </button>
              {pairsOpen && (
                <div className="pairs-table-wrapper"
                  style={{ marginBottom: 0, border: '1px solid #ebebeb',
                           borderTop: 'none', borderRadius: '0 0 12px 12px', overflow: 'hidden' }}>
                  <table className="pairs-table">
                    <thead>
                      <tr>
                        <th>{result.wizard_data?.xVar || 'x'}</th>
                        <th>{result.wizard_data?.yVar || 'y'}</th>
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
              )}
            </div>

            <OLSResults pairs={result.pairs} wizardData={result.wizard_data} />
          </div>
        )}
        {notification && (
          <Toast message={notification.message} type={notification.type} onExited={() => setNotification(null)} />
        )}
      </div>
    </div>
  )
}
