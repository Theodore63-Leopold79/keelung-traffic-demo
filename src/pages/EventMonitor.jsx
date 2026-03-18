import React, { useState, useMemo } from 'react'
import { Checkbox, Tag, Button, Modal, Select, message } from 'antd'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import initialEvents from '../data/events'

const typeLabels = { congestion: '交通壅塞', accident: '交通事故', priority: '優先通行' }
const typeColors = { congestion: '#faad14', accident: '#ff4d4f', priority: '#52c41a' }
const levelLabels = { high: '高', medium: '中', low: '低' }
const levelColors = { high: '#ff4d4f', medium: '#faad14', low: '#52c41a' }
const statusLabels = { open: '待處理', processing: '處理中', closed: '已結案' }

function createEventIcon(type) {
  const color = typeColors[type] || '#999'
  const icons = { congestion: '🚗', accident: '⚠️', priority: '🚑' }
  return L.divIcon({
    className: '',
    html: `<div style="
      width:36px;height:36px;border-radius:50%;
      background:${color}22;border:2px solid ${color};
      display:flex;align-items:center;justify-content:center;
      font-size:18px;box-shadow:0 0 12px ${color}66;
      animation: pulse 2s infinite;
    ">${icons[type] || '❓'}</div>
    <style>@keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.1)} }</style>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  })
}

export default function EventMonitor() {
  const [events, setEvents] = useState([...initialEvents])
  const [typeFilter, setTypeFilter] = useState(['congestion', 'accident', 'priority'])
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [actionModalOpen, setActionModalOpen] = useState(false)

  const latestDate = useMemo(() => {
    const dates = events.map(e => e.occurredAt.slice(0, 10))
    return dates.sort().reverse()[0] || ''
  }, [events])

  const todayEvents = useMemo(() =>
    events.filter(e => e.occurredAt.startsWith(latestDate) && typeFilter.includes(e.type)),
    [events, typeFilter, latestDate]
  )
  const pendingEvents = useMemo(() => todayEvents.filter(e => e.status !== 'closed'), [todayEvents])
  const closedEvents = useMemo(() => todayEvents.filter(e => e.status === 'closed'), [todayEvents])

  const handleProcess = (event) => { setSelectedEvent(event); setActionModalOpen(true) }

  const handleUpdateStatus = (newStatus) => {
    if (!selectedEvent) return
    const now = new Date().toLocaleString('zh-TW')
    setEvents(prev => prev.map(e => {
      if (e.id !== selectedEvent.id) return e
      const actionLabel = newStatus === 'processing' ? '開始處理' : '結案'
      return {
        ...e,
        status: newStatus,
        history: [...e.history, { action: actionLabel, operator: '系統管理員', timestamp: now, notes: `手動${actionLabel}` }]
      }
    }))
    message.success(`事件已${newStatus === 'processing' ? '開始處理' : '結案'}`)
    setActionModalOpen(false)
  }

  return (
    <div className="page-container">
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">待處理</div>
          <div className="stat-value red">{events.filter(e => e.status === 'open').length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">處理中</div>
          <div className="stat-value orange">{events.filter(e => e.status === 'processing').length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">今日事件</div>
          <div className="stat-value blue">{events.filter(e => e.occurredAt.startsWith(latestDate)).length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">壅塞</div>
          <div className="stat-value orange">{events.filter(e => e.type === 'congestion' && e.status !== 'closed').length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">事故</div>
          <div className="stat-value red">{events.filter(e => e.type === 'accident' && e.status !== 'closed').length}</div>
        </div>
      </div>

      <div className="filter-bar">
        <label>事件類型：</label>
        <Checkbox.Group value={typeFilter} onChange={setTypeFilter}
          options={[
            { label: '🚗 交通壅塞', value: 'congestion' },
            { label: '⚠️ 交通事故', value: 'accident' },
            { label: '🚑 優先通行', value: 'priority' },
          ]}
        />
      </div>

      <div className="monitor-layout">
        <div className="map-container" style={{ minHeight: 450 }}>
          <MapContainer center={[25.133, 121.740]} zoom={14} style={{ height: '100%', width: '100%' }}
            zoomControl={true} attributionControl={false}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            {todayEvents.map(ev => (
              <Marker key={ev.id} position={[ev.lat, ev.lng]} icon={createEventIcon(ev.type)}>
                <Popup>
                  <div>
                    <b>{ev.eventNo}</b><br />
                    <b>類型：</b><span style={{ color: typeColors[ev.type] }}>{typeLabels[ev.type]}</span><br />
                    <b>等級：</b><span style={{ color: levelColors[ev.level] }}>{levelLabels[ev.level]}</span><br />
                    <b>時間：</b>{ev.occurredAt}<br />
                    <b>地點：</b>{ev.location}<br />
                    <b>狀態：</b>{statusLabels[ev.status]}<br />
                    <b>說明：</b>{ev.description}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div className="event-list-panel" style={{ overflowY: 'auto' }}>
          <div className="panel-header">
            <h3>⚡ 即時事件列表 ({pendingEvents.length})</h3>
          </div>
          {pendingEvents.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>目前無進行中事件</div>
          ) : (
            pendingEvents.map(ev => (
              <div key={ev.id} className="event-item">
                <div className="event-info">
                  <div>
                    <span className={`event-type-badge badge-${ev.type}`}>{typeLabels[ev.type]}</span>
                    <Tag color={levelColors[ev.level]} style={{ border: 'none' }}>{levelLabels[ev.level]}</Tag>
                    <Tag color={ev.status === 'open' ? 'red' : 'orange'} style={{ border: 'none' }}>{statusLabels[ev.status]}</Tag>
                  </div>
                  <div style={{ fontSize: 13, marginTop: 4 }}>{ev.location}</div>
                  <div className="event-time">{ev.occurredAt} | {ev.eventNo}</div>
                </div>
                <Button type="primary" size="small" ghost onClick={() => handleProcess(ev)}>
                  {ev.status === 'open' ? '處理' : '結案'}
                </Button>
              </div>
            ))
          )}

          {closedEvents.length > 0 && (
            <>
              <div className="panel-header" style={{ marginTop: 8, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12 }}>
                <h3>✅ 今日已結案 ({closedEvents.length})</h3>
              </div>
              {closedEvents.map(ev => (
                <div key={ev.id} className="event-item" style={{ opacity: 0.6 }}>
                  <div className="event-info">
                    <div>
                      <span className={`event-type-badge badge-${ev.type}`}>{typeLabels[ev.type]}</span>
                      <Tag color={levelColors[ev.level]} style={{ border: 'none' }}>{levelLabels[ev.level]}</Tag>
                      <Tag color="green" style={{ border: 'none' }}>已結案</Tag>
                    </div>
                    <div style={{ fontSize: 13, marginTop: 4 }}>{ev.location}</div>
                    <div className="event-time">{ev.occurredAt} | {ev.eventNo}</div>
                  </div>
                  <Tag color="green" style={{ border: 'none', cursor: 'default' }}>已結案</Tag>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      <Modal title="事件處理" open={actionModalOpen} onCancel={() => setActionModalOpen(false)} footer={null} width={500}>
        {selectedEvent && (
          <div style={{ padding: '8px 0' }}>
            <p><b>事件編號：</b>{selectedEvent.eventNo}</p>
            <p><b>事件類型：</b>{typeLabels[selectedEvent.type]}</p>
            <p><b>事件等級：</b>{levelLabels[selectedEvent.level]}</p>
            <p><b>發生時間：</b>{selectedEvent.occurredAt}</p>
            <p><b>發生地點：</b>{selectedEvent.location}</p>
            <p><b>說明：</b>{selectedEvent.description}</p>
            <h4 style={{ marginTop: 16 }}>事件歷程：</h4>
            {selectedEvent.history.map((h, i) => (
              <div key={i} style={{ padding: '4px 0', fontSize: 13, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <Tag>{h.action}</Tag> {h.operator} - {h.timestamp}<br />
                <span style={{ color: 'rgba(255,255,255,0.5)', marginLeft: 8 }}>{h.notes}</span>
              </div>
            ))}
            <div style={{ marginTop: 20, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              {selectedEvent.status === 'open' && (
                <Button type="primary" onClick={() => handleUpdateStatus('processing')}>開始處理</Button>
              )}
              {(selectedEvent.status === 'open' || selectedEvent.status === 'processing') && (
                <Button type="primary" danger onClick={() => handleUpdateStatus('closed')}>結案</Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
