import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { skills } from '../data/skills'
import SkillCard from '../components/SkillCard'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export default function Home() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [savedCount, setSavedCount] = useState(0)

  useEffect(() => {
    if (!user) return
    supabase
      .from('results')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .then(({ count }) => setSavedCount(count ?? 0))
  }, [user])

  const handleOpen = (skillId) => {
    navigate(`/skill/${skillId}`)
  }

  return (
    <div className="home">
      <header className="home-header">
        <div className="header-content">
          <div className="logo-group">
            <span className="logo-icon">📊</span>
            <h1 className="logo-text">EconSkills</h1>
          </div>
          <p className="subtitle">Econometrics tools for university students</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            className="saved-btn"
            onClick={() => navigate('/saved')}
            id="toggle-saved-results"
          >
            <span className="saved-icon">📋</span>
            Saved Results
            {savedCount > 0 && (
              <span className="badge">{savedCount}</span>
            )}
          </button>
          <button
            className="saved-btn"
            onClick={signOut}
            style={{ background: 'none', border: '1px solid #ebebeb' }}
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="skills-grid" id="skills-grid">
        {skills.map((skill) => (
          <div className="skill-card" id={`skill-card-${skill.id}`} key={skill.id}>
            <div className="card-icon">{skill.icon}</div>
            <span style={{ fontSize: '0.85rem', color: '#888', marginBottom: '4px', display: 'block' }}>
              {skill.id === 'ols-estimator' ? 'Skill 1' : 'Skill 2'}
            </span>
            <h2 className="card-title">{skill.name}</h2>
            <p className="card-tagline">{skill.tagline}</p>
            <button className="card-btn" onClick={() => handleOpen(skill.id)} id={`open-${skill.id}`}>
              Open
              <span className="btn-arrow">→</span>
            </button>
          </div>
        ))}
      </main>
    </div>
  )
}
