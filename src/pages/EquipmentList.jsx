import React, { useState } from 'react'
import { Table, Button, Modal, Form, Input, Select, Tag, Space, Popconfirm, message, DatePicker } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import initialEquipment from '../data/equipment'
import initialContracts from '../data/contracts'

const statusLabels = { online: '上線', offline: '離線', abnormal: '異常' }
const statusColors = { online: 'green', offline: 'red', abnormal: 'orange' }

export default function EquipmentList() {
  const [equipment, setEquipment] = useState([...initialEquipment])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form] = Form.useForm()
  const [searchText, setSearchText] = useState('')
  const [typeFilter, setTypeFilter] = useState(null)
  const [statusFilter, setStatusFilter] = useState(null)

  const filtered = equipment.filter(e => {
    if (typeFilter && e.type !== typeFilter) return false
    if (statusFilter && e.status !== statusFilter) return false
    if (searchText && !e.location.includes(searchText) && !e.equipmentNo.toLowerCase().includes(searchText.toLowerCase()) && !e.brand.includes(searchText)) return false
    return true
  })

  const handleAdd = () => {
    setEditingItem(null)
    form.resetFields()
    form.setFieldsValue({ type: 'CCTV', status: 'online' })
    setModalOpen(true)
  }

  const handleEdit = (record) => {
    setEditingItem(record)
    form.setFieldsValue({
      ...record,
      installDate: record.installDate ? dayjs(record.installDate) : null,
      warrantyExpiry: record.warrantyExpiry ? dayjs(record.warrantyExpiry) : null,
    })
    setModalOpen(true)
  }

  const handleDelete = (id) => {
    setEquipment(prev => prev.filter(e => e.id !== id))
    message.success('設備已刪除')
  }

  const handleSave = () => {
    form.validateFields().then(values => {
      const data = {
        ...values,
        installDate: values.installDate?.format('YYYY-MM-DD') || '',
        warrantyExpiry: values.warrantyExpiry?.format('YYYY-MM-DD') || '',
      }
      if (editingItem) {
        setEquipment(prev => prev.map(e => e.id === editingItem.id ? { ...e, ...data } : e))
        message.success('設備已更新')
      } else {
        const newId = Math.max(...equipment.map(e => e.id), 0) + 1
        const newNo = `${data.type}-KL-${String(newId).padStart(3, '0')}`
        setEquipment(prev => [...prev, { ...data, id: newId, equipmentNo: newNo, lat: 25.13 + Math.random() * 0.02, lng: 121.73 + Math.random() * 0.03, photo: null }])
        message.success('設備已新增')
      }
      setModalOpen(false)
    })
  }

  const columns = [
    { title: '設備編號', dataIndex: 'equipmentNo', key: 'equipmentNo', width: 130, sorter: (a, b) => a.equipmentNo.localeCompare(b.equipmentNo) },
    { title: '類型', dataIndex: 'type', key: 'type', width: 80, render: t => <Tag color={t === 'CCTV' ? 'blue' : 'purple'}>{t}</Tag> },
    { title: '位置', dataIndex: 'location', key: 'location', ellipsis: true },
    { title: '狀態', dataIndex: 'status', key: 'status', width: 80, render: s => <Tag className={`status-${s}`}>{statusLabels[s]}</Tag> },
    { title: '廠牌', dataIndex: 'brand', key: 'brand', width: 100 },
    { title: '型號', dataIndex: 'model', key: 'model', width: 140 },
    { title: '規格', dataIndex: 'spec', key: 'spec', width: 100 },
    { title: '建置日期', dataIndex: 'installDate', key: 'installDate', width: 110 },
    { title: '合約編號', dataIndex: 'contractId', key: 'contractId', width: 130,
      render: id => { const c = initialContracts.find(c => c.id === id); return c ? c.contractNo : '-' }
    },
    { title: '保固到期', dataIndex: 'warrantyExpiry', key: 'warrantyExpiry', width: 110,
      render: d => {
        const isExpiringSoon = d && dayjs(d).diff(dayjs(), 'month') < 6
        return <span style={{ color: isExpiringSoon ? '#faad14' : undefined }}>{d}</span>
      }
    },
    { title: '建置廠商', dataIndex: 'builderVendor', key: 'builderVendor', width: 130 },
    { title: '維護廠商', dataIndex: 'maintenanceVendor', key: 'maintenanceVendor', width: 130 },
    {
      title: '操作', key: 'action', width: 120, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)} size="small">編輯</Button>
          <Popconfirm title="確定要刪除此設備？" onConfirm={() => handleDelete(record.id)} okText="確定" cancelText="取消">
            <Button type="link" danger icon={<DeleteOutlined />} size="small">刪除</Button>
          </Popconfirm>
        </Space>
      )
    },
  ]

  return (
    <div className="page-container">
      <div className="filter-bar">
        <label>搜尋：</label>
        <Input placeholder="搜尋設備..." prefix={<SearchOutlined />} style={{ width: 220 }}
          allowClear onChange={e => setSearchText(e.target.value)} />
        <label>類型：</label>
        <Select placeholder="全部" allowClear style={{ width: 120 }} onChange={v => setTypeFilter(v)}
          options={[{ label: 'CCTV', value: 'CCTV' }, { label: 'CMS', value: 'CMS' }]} />
        <label>狀態：</label>
        <Select placeholder="全部" allowClear style={{ width: 120 }} onChange={v => setStatusFilter(v)}
          options={[{ label: '上線', value: 'online' }, { label: '離線', value: 'offline' }, { label: '異常', value: 'abnormal' }]} />
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增設備</Button>
      </div>

      <Table dataSource={filtered} columns={columns} rowKey="id" size="small"
        scroll={{ x: 1700 }} pagination={{ pageSize: 10, showSizeChanger: true, showTotal: t => `共 ${t} 筆` }}
        style={{ background: '#16213e', borderRadius: 10 }} />

      <Modal title={editingItem ? '編輯設備' : '新增設備'} open={modalOpen}
        onCancel={() => setModalOpen(false)} onOk={handleSave} width={640} okText="儲存" cancelText="取消">
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="type" label="設備類型" rules={[{ required: true }]}>
              <Select options={[{ label: 'CCTV', value: 'CCTV' }, { label: 'CMS', value: 'CMS' }]} />
            </Form.Item>
            <Form.Item name="status" label="設備狀態" rules={[{ required: true }]}>
              <Select options={[{ label: '上線', value: 'online' }, { label: '離線', value: 'offline' }, { label: '異常', value: 'abnormal' }]} />
            </Form.Item>
            <Form.Item name="location" label="設備位置" rules={[{ required: true }]}>
              <Input placeholder="例：基隆市中正路/信一路口" />
            </Form.Item>
            <Form.Item name="brand" label="廠牌" rules={[{ required: true }]}>
              <Input placeholder="例：Hikvision" />
            </Form.Item>
            <Form.Item name="model" label="型號">
              <Input placeholder="例：DS-2CD2T47G2" />
            </Form.Item>
            <Form.Item name="spec" label="規格">
              <Input placeholder="例：4MP 紅外線" />
            </Form.Item>
            <Form.Item name="installDate" label="建置日期">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="contractId" label="合約編號">
              <Select allowClear placeholder="選擇合約"
                options={initialContracts.map(c => ({ label: c.contractNo, value: c.id }))} />
            </Form.Item>
            <Form.Item name="warrantyExpiry" label="保固到期日">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="builderVendor" label="建置廠商">
              <Input placeholder="例：亞旭電腦" />
            </Form.Item>
            <Form.Item name="maintenanceVendor" label="維護廠商">
              <Input placeholder="例：亞旭電腦" />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  )
}
