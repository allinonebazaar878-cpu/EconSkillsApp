import React, { useEffect, useState } from 'react'

export default function Toast({ message, type = 'success', duration = 3000, onExited }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(onExited, 300) // Wait for animation
    }, duration)

    return () => clearTimeout(timer)
  }, [duration, onExited])

  return (
    <div 
      className={`toast ${type} ${visible ? 'visible' : ''}`}
      style={{
        position: 'fixed',
        bottom: '32px',
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: type === 'success' ? '#008489' : '#FF385C',
        color: 'white',
        padding: '12px 24px',
        borderRadius: '32px',
        fontWeight: '600',
        zIndex: 1000,
        boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
        transition: 'all 0.3s ease-in-out',
        opacity: visible ? 1 : 0,
        pointerEvents: 'none'
      }}
    >
      {type === 'success' ? '✅' : '❌'} {message}
    </div>
  )
}
