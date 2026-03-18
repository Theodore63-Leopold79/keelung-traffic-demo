import React, { useState, useMemo } from 'react'
import { Table, Tag, Select, Input, Modal, Timeline } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import initialEvents from '../data/events'

const typeLabels = { congestion: '交通壅塞', accident: '交通事故', priority: '優先通行' }
const typeColors = { congestion: '#faad14', accident: '#ff4d4f', priority: '#52c41a' }
const levelLabels = { high: '高', medium: '中', low: '低' }
const levelColors = { high: '#ff4d4f', medium: '#faad14', low: '#52c41a' }
const statusLabels = { open: '待處理', processing: '處理中', closed: '已結案' }
const statusColors = { open: 'red', processing: 'orange', closed: 'green' }
const ttStyle = { contentStyle: { background: '#1a2744', border: '1px solid rgba(0,180,216,0.3)', borderRadius: 8 }, labelStyle: { color: '#e0e0e0' }, itemStyle: { color: '#e0e0e0' } }

export default function EventHistory() {
  const [events] = useState([...initialEvents])
  const [searchText, setSearchText] = useState('')
  const [typeFilter, setTypeFilter] = useState(null)
  const [statusFilter, setStatusFilter] = useState(null)
  const [detailEvent, setDetailEvent] = useState(null)

  const filtered = events.filter(e => {
    if (typeFilter && e.type !== typeFilter) return false
    if (statusFilter && e.status !== statusFilter) return false
    if (searchText && !e.location.includes(searchText) && !e.eventNo.toLowerCase().includes(searchText.toLowerCase())) return false
    return true
  })

  const typeStats = useMemo(() => [
    { name: '壅塞', value: events.filter(e => e.type === 'congestion').length, color: '#faad14' },
    { name: '事故', value: events.filter(e => e.type === 'accident').length, color: '#ff4d4f' },
    { name: '優先', value: events.filter(e => e.type === 'priority').length, color: '#52c41a' },
  ], [events])

  const dailyStats = useMemo(() => {
    const c = {}
    events.forEach(e => { const d = e.occurredAt.split(' ')[0].slice(5); c[d] = (c[d] || 0) + 1 })
    return Object.entries(c).sort().slice(-7).map(([date, count]) => ({ date, count }))
  }, [events])

  const levelStats = useMemo(() => [
    { name: '高', count: events.filter(e => e.level === 'high').length },
    { name: '中', count: events.filter(e => e.level === 'medium').length },
    { name: '低', count: events.filter(e => e.level === 'low').length },
  ], [events])

  const columns = [
    { title: '事件編號', dataIndex: 'eventNo', width: 140, sorter: (a, b) => a.eventNo.localeCompare(b.eventNo) },
    { title: '類型', dataIndex: 'type', width: 100, render: t => <Tag color={typeColors[t]} style={{ border: 'none' }}>{typeLabels[t]}</Tag> },
    { title: '等級', dataIndex: 'level', width: 70, render: l => <Tag color={levelColors[l]} style={{ border: 'none' }}>{levelLabels[l]}</Tag> },
    { title: '發生時間', dataIndex: 'occurredAt', width: 160, sorter: (a, b) => a.occurredAt.localeCompare(b.occurredAt), defaultSortOrder: 'descend' },
    { title: '地點', dataIndex: 'location', ellipsis: true },
    { title: '狀態', dataIndex: 'status', width: 90, render: s => <Tag color={statusColors[s]}>{statusLabels[s]}</Tag> },
    { title: '說明', dataIndex: 'description', ellipsis: true },
    { title: '操作', width: 80, render: (_, r) => <a onClick={() => setDetailEvent(r)}>詳情</a> },
  ]

  return (
    <div className="page-container">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        <div className="chart-container">
          <h4>📊 事件趨勢 (近7日)</h4>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={dailyStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="date" tick={{ fill: '#999', fontSize: 11 }} />
              <YAxis tick={{ fill: '#999', fontSize: 11 }} />
              <Tooltip {...ttStyle} />
              <Line type="monotone" dataKey="count" stroke="#00b4d8" strokeWidth={2} dot={{ fill: '#00b4d8', r: 4 }} name="事件數" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-container">
          <h4>📋 事件類型分布</h4>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={typeStats} cx="50%" cy="42%" innerRadius={25} outerRadius={40} paddingAngle={3} dataKey="value"
                label={({ name, value, fill, cx, cy, midAngle, outerRadius: oR }) => {
                  const RADIAN = Math.PI / 180
                  const radius = oR + 20
                  const x = cx + radius * Math.cos(-midAngle * RADIAN)
                  const y = cy + radius * Math.sin(-midAngle * RADIAN)
                  return <text x={x} y={y} fill={fill} textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={12}>{`${name}: ${value}`}</text>
                }}
                labelLine={{ stroke: 'rgba(255,255,255,0.3)' }}>
                {typeStats.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Legend wrapperStyle={{ fontSize: 12 }}
                payload={typeStats.map(s => ({ value: s.name, type: 'square', color: s.color }))} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-container">
          <h4>⚡ 事件等級分布</h4>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={levelStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="name" tick={{ fill: '#999', fontSize: 12 }} />
              <YAxis tick={{ fill: '#999', fontSize: 12 }} />
              <Tooltip {...ttStyle} />
              <Bar dataKey="count" name="事件數" radius={[4, 4, 0, 0]}>
                {levelStats.map((_, i) => <Cell key={i} fill={['#ff4d4f', '#faad14', '#52c41a'][i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="filter-bar">
        <label>搜尋：</label>
        <Input placeholder="搜尋事件..." prefix={<SearchOutlined />} style={{ width: 220 }}
          allowClear onChange={e => setSearchText(e.target.value)} />
        <label>類型：</label>
        <Select placeholder="全部" allowClear style={{ width: 130 }} onChange={v => setTypeFilter(v)}
          options={Object.entries(typeLabels).map(([k, v]) => ({ label: v, value: k }))} />
        <label>狀態：</label>
        <Select placeholder="全部" allowClear style={{ width: 120 }} onChange={v => setStatusFilter(v)}
          options={Object.entries(statusLabels).map(([k, v]) => ({ label: v, value: k }))} />
      </div>

      <Table dataSource={filtered} columns={columns} rowKey="id" size="small"
        scroll={{ x: 1100 }} pagination={{ pageSize: 10, showSizeChanger: true, showTotal: t => `共 ${t} 筆` }}
        style={{ background: '#16213e', borderRadius: 10 }} />

      <Modal title={`事件詳情 — ${detailEvent?.eventNo || ''}`} open={!!detailEvent}
        onCancel={() => setDetailEvent(null)} footer={null} width={560}>
        {detailEvent && (
          <div style={{ padding: '8px 0' }}>
            <p><b>類型：</b><Tag color={typeColors[detailEvent.type]} style={{ border: 'none' }}>{typeLabels[detailEvent.type]}</Tag>
              <b>等級：</b><Tag color={levelColors[detailEvent.level]} style={{ border: 'none' }}>{levelLabels[detailEvent.level]}</Tag>
              <b>狀態：</b><Tag color={statusColors[detailEvent.status]}>{statusLabels[detailEvent.status]}</Tag></p>
            <p><b>時間：</b>{detailEvent.occurredAt}</p>
            <p><b>地點：</b>{detailEvent.location}</p>
            <p><b>說明：</b>{detailEvent.description}</p>
            <h4 style={{ marginTop: 16, marginBottom: 12 }}>📝 事件處理歷程</h4>
            <Timeline items={detailEvent.history.map(h => ({
              color: h.action === '結案' ? 'green' : h.action === '系統偵測' ? 'blue' : 'orange',
              children: (<div><b>{h.action}</b> — {h.operator}<br />
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)' }}>{h.timestamp}</span><br />
                <span style={{ fontSize: 13 }}>{h.notes}</span></div>)
            }))} />
          </div>
        )}
      </Modal>
    </div>
  )
}
