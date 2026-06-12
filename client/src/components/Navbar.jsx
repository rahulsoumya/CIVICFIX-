import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showDropdown, setShowDropdown] = useState(false)

  const isActive = (path) => location.pathname === path

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav style={{ background: '#1e40af' }} className="px-6 py-3 flex items-center justify-between sticky top-0 z-50">

      {/* Logo */}
      <Link to="/map" className="flex items-center gap-2">
        <div style={{ background: '#f59e0b', color: '#1e40af' }}
          className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm">
          C
        </div>
        <span className="text-white font-bold text-lg">CivicFix</span>
      </Link>

      {/* Nav Links */}
      {user && (
        <div className="hidden md:flex items-center gap-1">
          {[
            { path: '/map', label: '🗺️ Map' },
            { path: '/leaderboard', label: '🏆 Leaderboard' },
            { path: '/report', label: '📍 Report Issue' },
            ...(user.role === 'admin' ? [{ path: '/admin', label: '🔧 Admin' }] : [])
          ].map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition
                ${isActive(item.path)
                  ? 'bg-white bg-opacity-20 text-white'
                  : 'text-blue-200 hover:text-white hover:bg-white hover:bg-opacity-10'
                }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}

      {/* Right */}
      <div className="flex items-center gap-3">
        {user ? (
          <>
            {/* Points badge */}
            <div style={{ background: '#f59e0b', color: '#1e40af' }}
              className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-full">
              <span className="text-xs font-bold">★ {user.points} pts</span>
            </div>

            {/* Avatar */}
            <div className="relative">
              <div
                onClick={() => setShowDropdown(!showDropdown)}
                className="w-9 h-9 rounded-full bg-white flex items-center justify-center font-bold text-blue-700 cursor-pointer hover:bg-blue-50 transition overflow-hidden"
              >
                {user.photo
                  ? <img src={user.photo} alt="avatar" className="w-full h-full object-cover" />
                  : user.name?.[0]?.toUpperCase()
                }
              </div>

              {showDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                  <div className="absolute right-0 top-11 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100" style={{ background: '#1e40af' }}>
                      <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                      <p className="text-xs text-blue-200">{user.badge}</p>
                    </div>
                    <div className="py-1">
                      {[
                        { label: '👤 My Profile', path: '/profile' },
                        { label: '🗺️ View Map', path: '/map' },
                        { label: '🏆 Leaderboard', path: '/leaderboard' },
                        { label: '📍 Report Issue', path: '/report' },
                      ].map(item => (
                        <button
                          key={item.path}
                          onClick={() => { navigate(item.path); setShowDropdown(false) }}
                          className="w-full text-left px-4 py-2.5 text-sm text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-gray-100 py-1">
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-red-50 transition"
                      >
                        🚪 Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="text-sm text-blue-200 hover:text-white transition">Login</Link>
            <Link to="/register" style={{ background: '#f59e0b', color: '#1e40af' }}
              className="text-sm px-4 py-2 rounded-lg font-bold hover:opacity-90 transition">
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar