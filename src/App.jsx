import React from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Home from './pages/Home'
import SkillPage from './pages/SkillPage'
import SavedResultsList from './pages/SavedResultsList'
import SavedResultDetail from './pages/SavedResultDetail'
import Login from './pages/Login'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return null

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />

  return children
}

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) return null

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
      <Route path="/skill/:skillId" element={<ProtectedRoute><SkillPage /></ProtectedRoute>} />
      <Route path="/saved" element={<ProtectedRoute><SavedResultsList /></ProtectedRoute>} />
      <Route path="/saved/:id" element={<ProtectedRoute><SavedResultDetail /></ProtectedRoute>} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
