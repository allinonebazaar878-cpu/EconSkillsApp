import React from 'react'

export default function SkillCard({ skill, onOpen }) {
  return (
    <div className="skill-card" id={`skill-card-${skill.id}`}>
      <div className="card-icon">{skill.icon}</div>
      <h2 className="card-title">{skill.name}</h2>
      <p className="card-tagline">{skill.tagline}</p>
      <button className="card-btn" onClick={onOpen} id={`open-${skill.id}`}>
        Open
        <span className="btn-arrow">→</span>
      </button>
    </div>
  )
}
