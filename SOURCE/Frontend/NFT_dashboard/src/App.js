import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { ThemeProvider, CssBaseline } from '@mui/material'
import { Toaster } from 'react-hot-toast'
import { theme } from './theme'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

// CoreUI Styles
import '@coreui/coreui/dist/css/coreui.min.css'
import '@coreui/icons/css/all.min.css'

// Layouts
import DefaultLayout from './layout/DefaultLayout'
import AuthLayout from './layout/AuthLayout'

// Views
import Dashboard from './views/dashboard/Dashboard'
import Login from './views/auth/Login'
import Profile from './views/profile/Profile'
import NFTs from './views/nfts/NFTs'
import Users from './views/users/Users'
import Coins from './views/coins/Coins'
import ContactForms from './views/contact/ContactForms'
import CoinPurchase from './views/coins/CoinPurchase'

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }
  return children
}

const queryClient = new QueryClient()

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DefaultLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="profile" element={<Profile />} />
              <Route path="nfts" element={<NFTs />} />
              <Route path="users" element={<Users />} />
              <Route path="coins" element={<Coins />} />
              <Route path="coin-purchase" element={<CoinPurchase />} />
              <Route path="contact-forms" element={<ContactForms />} />
            </Route>
          </Routes>
        </Router>
        <Toaster position="top-right" />
        <ToastContainer />
        <ReactQueryDevtools initialIsOpen={false} />
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
