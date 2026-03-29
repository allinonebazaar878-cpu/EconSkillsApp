import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import SkillPage from './pages/SkillPage'
import SavedResultsList from './pages/SavedResultsList'
import SavedResultDetail from './pages/SavedResultDetail'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/skill/:skillId" element={<SkillPage />} />
      <Route path="/saved" element={<SavedResultsList />} />
      <Route path="/saved/:id" element={<SavedResultDetail />} />
    </Routes>
  )
}
