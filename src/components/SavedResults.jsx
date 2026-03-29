import React from 'react'

export default function SavedResults({ results, onDelete }) {
  if (results.length === 0) {
    return (
      <div className="saved-panel">
        <div className="saved-panel-inner">
          <h2 className="saved-title">Saved Results</h2>
          <p className="saved-empty">No saved results yet. Open a skill and save your first calculation!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="saved-panel">
      <div className="saved-panel-inner">
        <h2 className="saved-title">Saved Results</h2>
        <div className="saved-list">
          {results.map((result, index) => (
            <div className="saved-item" key={index}>
              <div className="saved-item-info">
                <span className="saved-skill-name">{result.skillName}</span>
                <span className="saved-date">
                  {new Date(result.timestamp).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                <p className="saved-data">{result.data}</p>
              </div>
              <button
                className="delete-btn"
                style={{ color: '#FF385C', width: 'auto', height: 'auto', padding: '6px 14px', borderRadius: '8px', fontWeight: 600 }}
                onClick={() => {
                  if (window.confirm('Are you sure you want to permanently delete this saved result?')) {
                    onDelete(index)
                  }
                }}
                title="Delete result"
                id={`delete-result-${index}`}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
