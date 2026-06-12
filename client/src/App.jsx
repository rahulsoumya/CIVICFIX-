import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import Map from './pages/Map'
import ReportIssue from './pages/ReportIssue'

const Layout = ({ children }) => {
  const location = useLocation()
  const hideNavbar = ['/login', '/register', '/'].includes(location.pathname)
  return (
    <div className="flex flex-col h-full">
      {!hideNavbar && <Navbar />}
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  )
}

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Layout must be INSIDE BrowserRouter */}
        <Layout>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/map" element={
              <ProtectedRoute><Map /></ProtectedRoute>
            } />
            <Route path="*" element={
              <h1 className="text-center mt-20 text-gray-400 text-2xl">404 — Not found</h1>
            } />
            <Route path="/report" element={
  <ProtectedRoute><ReportIssue /></ProtectedRoute>
} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App