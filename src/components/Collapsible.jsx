import React, { useState } from 'react'

export default function Collapsible({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="collapsible">
      <button
        className={`collapsible-header ${open ? 'open' : ''}`}
        onClick={() => setOpen(!open)}
        type="button"
      >
        <span className="collapsible-title">{title}</span>
        <span className={`collapsible-arrow ${open ? 'open' : ''}`}>›</span>
      </button>
      {open && <div className="collapsible-body">{children}</div>}
    </div>
  )
}
