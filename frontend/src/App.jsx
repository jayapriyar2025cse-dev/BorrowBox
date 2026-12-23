import { useState, useCallback } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Layout } from './components/Layout'
import { Toast } from './components/Toast'

import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Dashboard } from './pages/Dashboard'
import { BrowseItems } from './pages/BrowseItems'
import { ItemDetails } from './pages/ItemDetails'
import { AddItem } from './pages/AddItem'
import { MyItems } from './pages/MyItems'
import { MyRequests } from './pages/MyRequests'
import { BorrowingHistory } from './pages/BorrowingHistory'
import { Messages } from './pages/Messages'
import { Profile } from './pages/Profile'
import { AdminDashboard } from './pages/AdminDashboard'
import { ManageUsers } from './pages/ManageUsers'
import { ManageRequests } from './pages/ManageRequests'

function AppPage({ children, adminOnly = false }) {
  return (
    <ProtectedRoute adminOnly={adminOnly}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  )
}

export default function App() {
  const [toast, setToast] = useState(null)

  const handleNotify = useCallback((nextToast) => {
    setToast(nextToast)
  }, [])

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Normal User Pages */}
          <Route
            path="/dashboard"
            element={
              <AppPage>
                <Dashboard />
              </AppPage>
            }
          />
          <Route
            path="/browse"
            element={
              <AppPage>
                <BrowseItems onNotify={handleNotify} />
              </AppPage>
            }
          />
          <Route
            path="/items/:id"
            element={
              <AppPage>
                <ItemDetails onNotify={handleNotify} />
              </AppPage>
            }
          />
          <Route
            path="/add-item"
            element={
              <AppPage>
                <AddItem onNotify={handleNotify} />
              </AppPage>
            }
          />
          <Route
            path="/my-items"
            element={
              <AppPage>
                <MyItems onNotify={handleNotify} />
              </AppPage>
            }
          />
          <Route
            path="/requests"
            element={
              <AppPage>
                <MyRequests onNotify={handleNotify} />
              </AppPage>
            }
          />
          <Route
            path="/my-requests"
            element={
              <AppPage>
                <MyRequests onNotify={handleNotify} />
              </AppPage>
            }
          />
          <Route
            path="/history"
            element={
              <AppPage>
                <BorrowingHistory />
              </AppPage>
            }
          />
          <Route
            path="/messages"
            element={
              <AppPage>
                <Messages onNotify={handleNotify} />
              </AppPage>
            }
          />
          <Route
            path="/messages/:requestId"
            element={
              <AppPage>
                <Messages onNotify={handleNotify} />
              </AppPage>
            }
          />
          <Route
            path="/profile"
            element={
              <AppPage>
                <Profile />
              </AppPage>
            }
          />

          {/* Admin Pages */}
          <Route
            path="/admin"
            element={
              <AppPage adminOnly>
                <AdminDashboard />
              </AppPage>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AppPage adminOnly>
                <ManageUsers onNotify={handleNotify} />
              </AppPage>
            }
          />
          <Route
            path="/admin/requests"
            element={
              <AppPage adminOnly>
                <ManageRequests />
              </AppPage>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <Toast toast={toast} onClose={() => setToast(null)} />
      </BrowserRouter>
    </AuthProvider>
  )
}
