import React, { useState, useMemo } from 'react'
import { Select, Input, Checkbox, Tag } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import initialEquipment from '../data/equipment'

const statusColors = { online: '#52c41a', offline: '#ff4d4f', abnormal: '#faad14' }
const statusLabels = { online: '上線', offline: '離線', abnormal: '異常' }
const typeLabels = { CCTV: 'CCTV 攝影機', CMS: 'CMS 看板' }

function createIcon(type, status) {
  const color = statusColors[status] || '#999'
  const symbol = type === 'CCTV' ? '📷' : '📺'
  return L.divIcon({
    className: '',
    html: `<div style="
      width:32px;height:32px;border-radius:50%;
      background:${color}22;border:2px solid ${color};
      display:flex;align-items:center;justify-content:center;
      font-size:16px;box-shadow:0 0 8px ${color}66;
    ">${symbol}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  })
}

function FlyTo({ center }) {
  const map = useMap()
  React.useEffect(() => {
    if (center) map.flyTo(center, 16, { duration: 1 })
  }, [center, map])
  return null
}

export default function EquipmentMonitor() {
  const [equipment] = useState(initialEquipment)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState(['CCTV', 'CMS'])
  const [statusFilter, setStatusFilter] = useState(['online', 'offline', 'abnormal'])
  const [flyTarget, setFlyTarget] = useState(null)

  const filtered = useMemo(() =>
    equipment.filter(e =>
      typeFilter.includes(e.type) &&
      statusFilter.includes(e.status) &&
      (search === '' || e.location.includes(search) || e.equipmentNo.toLowerCase().includes(search.toLowerCase()))
    ), [equipment, search, typeFilter, statusFilter])

  const stats = useMemo(() => {
    const total = equipment.length
    const online = equipment.filter(e => e.status === 'online').length
    const offline = equipment.filter(e => e.status === 'offline').length
    const abnormal = equipment.filter(e => e.status === 'abnormal').length
    return { total, online, offline, abnormal, rate: total > 0 ? ((online / total) * 100).toFixed(1) : 0 }
  }, [equipment])

  const pieData = [
    { name: '上線', value: stats.online, color: '#52c41a' },
    { name: '離線', value: stats.offline, color: '#ff4d4f' },
    { name: '異常', value: stats.abnormal, color: '#faad14' },
  ]

  const handleSearch = (value) => {
    setSearch(value)
    const found = equipment.find(e => e.location.includes(value) || e.equipmentNo.toLowerCase().includes(value.toLowerCase()))
    if (found) setFlyTarget([found.lat, found.lng])
  }

  return (
    <div className="page-container">
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">設備總數</div>
          <div className="stat-value blue">{stats.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">上線</div>
          <div className="stat-value green">{stats.online}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">離線</div>
          <div className="stat-value red">{stats.offline}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">異常</div>
          <div className="stat-value orange">{stats.abnormal}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">妥善率</div>
          <div className="stat-value green">{stats.rate}%</div>
        </div>
      </div>

      <div className="filter-bar">
        <label>搜尋：</label>
        <Input.Search
          placeholder="搜尋道路或設備編號..."
          style={{ width: 260 }}
          allowClear
          onSearch={handleSearch}
          onChange={e => { if (!e.target.value) setSearch('') }}
          prefix={<SearchOutlined />}
        />
        <label>設備類型：</label>
        <Checkbox.Group value={typeFilter} onChange={setTypeFilter}
          options={[{ label: 'CCTV', value: 'CCTV' }, { label: 'CMS', value: 'CMS' }]}
        />
        <label>設備狀態：</label>
        <Checkbox.Group value={statusFilter} onChange={setStatusFilter}
          options={[
            { label: '上線', value: 'online' },
            { label: '離線', value: 'offline' },
            { label: '異常', value: 'abnormal' },
          ]}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
        <div className="map-container" style={{ height: 520 }}>
          <MapContainer center={[25.133, 121.740]} zoom={14} style={{ height: '100%', width: '100%' }}
            zoomControl={true} attributionControl={false}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            <FlyTo center={flyTarget} />
            {filtered.map(eq => (
              <Marker key={eq.id} position={[eq.lat, eq.lng]} icon={createIcon(eq.type, eq.status)}>
                <Popup>
                  <div>
                    <b>{eq.equipmentNo}</b><br />
                    <b>類型：</b>{typeLabels[eq.type]}<br />
                    <b>位置：</b>{eq.location}<br />
                    <b>狀態：</b><span style={{ color: statusColors[eq.status] }}>{statusLabels[eq.status]}</span><br />
                    <b>廠牌：</b>{eq.brand} {eq.model}<br />
                    <b>保固到期：</b>{eq.warrantyExpiry}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div className="chart-container" style={{ height: 520, display: 'flex', flexDirection: 'column' }}>
          <h4>設備妥善率</h4>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="45%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1a2744', border: '1px solid rgba(0,180,216,0.3)', borderRadius: 8, color: '#e0e0e0' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ padding: '8px 0', textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
            CCTV: {equipment.filter(e => e.type === 'CCTV').length} 台 | CMS: {equipment.filter(e => e.type === 'CMS').length} 台
          </div>
        </div>
      </div>
    </div>
  )
}
