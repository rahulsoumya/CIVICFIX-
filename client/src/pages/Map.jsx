import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API_URL from '../config'
import 'leaflet/dist/leaflet.css'

import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
})

const createIcon = (color) => L.divIcon({
  className: '',
  html: `<div style="
    width:22px;height:22px;
    background:${color};
    border:3px solid white;
    border-radius:50%;
    box-shadow:0 2px 8px rgba(0,0,0,0.3);
  "></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -14]
})

const statusIcons = {
  pending: createIcon('#ef4444'),
  inprogress: createIcon('#f59e0b'),
  resolved: createIcon('#10b981'),
  rejected: createIcon('#6b7280')
}

const categoryEmoji = {
  pothole: '🕳️', streetlight: '💡', garbage: '🗑️',
  water: '💧', electricity: '⚡', sewage: '🚰', other: '⚠️'
}

const statusColors = {
  pending: { bg: '#fee2e2', text: '#991b1b' },
  inprogress: { bg: '#fef3c7', text: '#92400e' },
  resolved: { bg: '#d1fae5', text: '#065f46' },
  rejected: { bg: '#f3f4f6', text: '#374151' }
}

const Map = () => {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')

  const fetchIssues = async () => {
    setLoading(true)
    try {
      let url = `${API_URL}/api/issues`
      const params = []
      if (selectedCategory !== 'all') params.push(`category=${selectedCategory}`)
      if (selectedStatus !== 'all') params.push(`status=${selectedStatus}`)
      if (params.length) url += '?' + params.join('&')
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setIssues(Array.isArray(data) ? data : [])
    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchIssues() }, [selectedCategory, selectedStatus])

  const categories = ['all', 'pothole', 'streetlight', 'garbage', 'water', 'electricity', 'sewage', 'other']
  const statuses = ['all', 'pending', 'inprogress', 'resolved', 'rejected']

  const stats = {
    total: issues.length,
    pending: issues.filter(i => i.status === 'pending').length,
    inprogress: issues.filter(i => i.status === 'inprogress').length,
    resolved: issues.filter(i => i.status === 'resolved').length,
  }

  return (
    <div style={{ height: 'calc(100vh - 57px)', display: 'flex', flexDirection: 'column' }}>

      {/* Stats bar */}
      <div style={{ background: '#1e3a8a' }} className="px-6 py-2 flex items-center gap-8 flex-shrink-0">
        {[
          { label: 'Total Issues', value: stats.total, color: 'white' },
          { label: 'Pending', value: stats.pending, color: '#fca5a5' },
          { label: 'In Progress', value: stats.inprogress, color: '#fcd34d' },
          { label: 'Resolved', value: stats.resolved, color: '#6ee7b7' },
        ].map(s => (
          <div key={s.label} className="text-center">
            <div style={{ color: s.color }} className="text-xl font-bold">{s.value}</div>
            <div className="text-xs text-blue-300">{s.label}</div>
          </div>
        ))}
        <div className="ml-auto">
          <button
            onClick={() => navigate('/report')}
            style={{ background: '#f59e0b', color: '#1e40af' }}
            className="px-4 py-1.5 rounded-lg text-sm font-bold hover:opacity-90 transition"
          >
            + Report Issue
          </button>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <div className="w-56 flex-shrink-0 bg-white border-r border-gray-100 flex flex-col overflow-hidden">

          {/* Filters */}
          <div className="p-3 border-b border-gray-100">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Category</p>
            <div className="flex flex-wrap gap-1">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className="text-xs px-2 py-1 rounded-full font-medium capitalize transition"
                  style={selectedCategory === cat
                    ? { background: '#1e40af', color: 'white' }
                    : { background: '#f3f4f6', color: '#6b7280' }
                  }
                >
                  {cat !== 'all' && categoryEmoji[cat]} {cat}
                </button>
              ))}
            </div>

            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-3">Status</p>
            <div className="flex flex-wrap gap-1">
              {statuses.map(s => (
                <button
                  key={s}
                  onClick={() => setSelectedStatus(s)}
                  className="text-xs px-2 py-1 rounded-full font-medium capitalize transition"
                  style={selectedStatus === s
                    ? { background: '#1e40af', color: 'white' }
                    : { background: '#f3f4f6', color: '#6b7280' }
                  }
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Recent issues list */}
          <div className="flex-1 overflow-y-auto p-3">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Issues ({issues.length})
            </p>

            {loading && <p className="text-xs text-gray-400 text-center py-4">Loading...</p>}

            {!loading && issues.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-4">No issues found</p>
            )}

            {issues.map(issue => (
              <div
                key={issue._id}
                onClick={() => navigate(`/issue/${issue._id}`)}
                className="bg-gray-50 rounded-xl p-2.5 mb-2 cursor-pointer hover:bg-blue-50 transition border border-transparent hover:border-blue-200"
              >
                <p className="text-xs font-semibold text-gray-800 truncate mb-1">
                  {categoryEmoji[issue.category]} {issue.title}
                </p>
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-medium capitalize"
                    style={statusColors[issue.status]
                      ? { background: statusColors[issue.status].bg, color: statusColors[issue.status].text }
                      : { background: '#f3f4f6', color: '#374151' }
                    }
                  >
                    {issue.status}
                  </span>
                  <span className="text-xs text-gray-400">👍 {issue.upvotes?.length || 0}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer
            center={[21.4669, 83.9756]}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {issues.map(issue => (
              <Marker
                key={issue._id}
                position={[issue.location.lat, issue.location.lng]}
                icon={statusIcons[issue.status] || statusIcons.pending}
              >
                <Popup>
                  <div style={{ minWidth: '160px' }}>
                    <p style={{ fontWeight: 700, fontSize: '13px', marginBottom: '4px' }}>
                      {categoryEmoji[issue.category]} {issue.title}
                    </p>
                    <p style={{ fontSize: '11px', color: '#6b7280', marginBottom: '6px' }}>
                      By {issue.reportedBy?.name || 'Anonymous'}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{
                        fontSize: '10px', padding: '2px 8px', borderRadius: '20px',
                        background: statusColors[issue.status]?.bg || '#f3f4f6',
                        color: statusColors[issue.status]?.text || '#374151',
                        textTransform: 'capitalize', fontWeight: 600
                      }}>
                        {issue.status}
                      </span>
                      <span style={{ fontSize: '11px', color: '#6b7280' }}>
                        👍 {issue.upvotes?.length || 0}
                      </span>
                    </div>
                    <button
                      onClick={() => navigate(`/issue/${issue._id}`)}
                      style={{
                        width: '100%', background: '#1e40af', color: 'white',
                        border: 'none', borderRadius: '8px', padding: '6px',
                        fontSize: '11px', fontWeight: 700, cursor: 'pointer'
                      }}
                    >
                      View Details →
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Legend */}
          <div className="absolute bottom-6 left-4 z-50 bg-white rounded-xl shadow-lg p-3 border border-gray-100">
            <p className="text-xs font-bold text-gray-600 mb-2">Map Legend</p>
            {[
              { color: '#ef4444', label: 'Pending' },
              { color: '#f59e0b', label: 'In Progress' },
              { color: '#10b981', label: 'Resolved' },
              { color: '#6b7280', label: 'Rejected' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2 mb-1">
                <div style={{ background: item.color }} className="w-3 h-3 rounded-full" />
                <span className="text-xs text-gray-500">{item.label}</span>
              </div>
            ))}
          </div>

          {/* Floating report button */}
          <button
            onClick={() => navigate('/report')}
            style={{ background: '#f59e0b', color: '#1e40af' }}
            className="absolute bottom-6 right-6 z-50 px-5 py-3 rounded-xl font-bold shadow-lg hover:opacity-90 transition flex items-center gap-2 text-sm"
          >
            📍 Report Issue
          </button>
        </div>
      </div>
    </div>
  )
}

export default Map