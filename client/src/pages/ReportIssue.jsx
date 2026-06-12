import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useAuth } from '../context/AuthContext'
import API_URL from '../config'

import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
})

const categories = [
  { value: 'pothole', label: '🕳️ Pothole' },
  { value: 'streetlight', label: '💡 Street Light' },
  { value: 'garbage', label: '🗑️ Garbage' },
  { value: 'water', label: '💧 Water Leak' },
  { value: 'electricity', label: '⚡ Electricity' },
  { value: 'sewage', label: '🚰 Sewage' },
  { value: 'other', label: '⚠️ Other' },
]

const LocationPicker = ({ onLocationSelect }) => {
  useMapEvents({
    click(e) { onLocationSelect(e.latlng) }
  })
  return null
}

const ReportIssue = () => {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', description: '', category: 'pothole', address: '' })
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [location, setLocation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [userPosition, setUserPosition] = useState([21.4669, 83.9756])

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserPosition([pos.coords.latitude, pos.coords.longitude]),
        () => {}
      )
    }
  }, [])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!location) { setError('Please click on the map to select location!'); return }
    setLoading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('title', form.title)
      formData.append('description', form.description)
      formData.append('category', form.category)
      formData.append('lat', location.lat)
      formData.append('lng', location.lng)
      formData.append('address', form.address)
      if (photo) formData.append('photo', photo)

      const res = await fetch(`${API_URL}/api/issues`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      })
      const data = await res.json()
      if (!res.ok) { setError(data.message); return }
      navigate('/map')
    } catch (err) {
      setError('Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ height: 'calc(100vh - 57px)', display: 'flex', flexDirection: 'column' }}>

      {/* Header bar */}
      <div style={{ background: '#1e3a8a' }} className="px-6 py-3 flex items-center gap-4 flex-shrink-0">
        <button
          onClick={() => navigate('/map')}
          className="text-blue-200 hover:text-white text-sm transition"
        >
          ← Back
        </button>
        <div>
          <h1 className="text-white font-bold text-base">📍 Report an Issue</h1>
          <p className="text-blue-300 text-xs">Click map to pin location → fill details → submit</p>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left — Map */}
        <div className="flex-1 relative">
          <MapContainer
            center={userPosition}
            zoom={14}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <LocationPicker onLocationSelect={setLocation} />
            {location && <Marker position={[location.lat, location.lng]} />}
          </MapContainer>

          {/* Location status overlay */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50">
            {location ? (
              <div style={{ background: '#d1fae5', color: '#065f46' }}
                className="px-4 py-2 rounded-full text-xs font-bold shadow-lg">
                ✅ Location pinned! Now fill the form →
              </div>
            ) : (
              <div style={{ background: 'rgba(30,64,175,0.9)', color: 'white' }}
                className="px-4 py-2 rounded-full text-xs font-bold shadow-lg">
                👆 Click anywhere on map to pin issue location
              </div>
            )}
          </div>
        </div>

        {/* Right — Form */}
        <div className="w-80 flex-shrink-0 bg-white border-l border-gray-100 flex flex-col overflow-y-auto">

          <div className="p-5 flex-1">

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-xs px-3 py-2 rounded-xl mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Category */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Category</label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {categories.map(cat => (
                    <button
                      type="button"
                      key={cat.value}
                      onClick={() => setForm({ ...form, category: cat.value })}
                      className="px-3 py-2 rounded-xl text-xs font-semibold transition text-left"
                      style={form.category === cat.value
                        ? { background: '#1e40af', color: 'white' }
                        : { background: '#f3f4f6', color: '#374151' }
                      }
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Issue Title</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 mt-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="e.g. Large pothole near school"
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 mt-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
                  placeholder="Describe the issue..."
                />
              </div>

              {/* Address */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Landmark (optional)
                </label>
                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 mt-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="e.g. Near Gandhi Park"
                />
              </div>

              {/* Photo */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Photo (optional)
                </label>
                {photoPreview && (
                  <img src={photoPreview} alt="preview"
                    className="w-full h-28 object-cover rounded-xl mt-1.5 mb-2" />
                )}
                <label htmlFor="photo-upload"
                  className="mt-1.5 flex items-center gap-2 bg-gray-50 border border-dashed border-gray-300 text-gray-500 text-xs px-3 py-2.5 rounded-xl hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition cursor-pointer">
                  📸 {photoPreview ? 'Change photo' : 'Upload photo evidence'}
                </label>
                <input id="photo-upload" type="file" accept="image/*"
                  onChange={handlePhotoChange} className="hidden" />
              </div>

              {/* Points */}
              <div style={{ background: '#fef3c7', color: '#92400e' }}
                className="rounded-xl px-3 py-2.5 text-xs font-semibold">
                ★ +10 pts for reporting • +50 pts when resolved!
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !location}
                style={{ background: !location ? '#e5e7eb' : '#f59e0b', color: !location ? '#9ca3af' : '#1e40af' }}
                className="w-full py-3 rounded-xl font-bold text-sm transition"
              >
                {loading ? 'Submitting...' : !location ? 'Pin location on map first' : '📍 Submit Report'}
              </button>

            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReportIssue