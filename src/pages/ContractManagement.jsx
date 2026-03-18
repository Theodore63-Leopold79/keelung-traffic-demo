import React, { useState } from 'react'
import { Table, Button, Modal, Form, Input, Select, Tag, Space, Popconfirm, message, DatePicker, Tabs, InputNumber } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import initialContracts from '../data/contracts'
import initialVendors from '../data/vendors'

export default function ContractManagement() {
  // === Contracts ===
  const [contracts, setContracts] = useState([...initialContracts])
  const [contractModalOpen, setContractModalOpen] = useState(false)
  const [editingContract, setEditingContract] = useState(null)
  const [contractForm] = Form.useForm()
  const [contractSearch, setContractSearch] = useState('')

  // === Vendors ===
  const [vendors, setVendors] = useState([...initialVendors])
  const [vendorModalOpen, setVendorModalOpen] = useState(false)
  const [editingVendor, setEditingVendor] = useState(null)
  const [vendorForm] = Form.useForm()

  // Contract CRUD
  const filteredContracts = contracts.filter(c =>
    !contractSearch || c.name.includes(contractSearch) || c.contractNo.includes(contractSearch) || c.vendor.includes(contractSearch)
  )

  const handleAddContract = () => {
    setEditingContract(null); contractForm.resetFields()
    contractForm.setFieldsValue({ category: '設備建置', warrantyYears: 3 })
    setContractModalOpen(true)
  }
  const handleEditContract = (record) => {
    setEditingContract(record)
    contractForm.setFieldsValue({
      ...record,
      startDate: record.startDate ? dayjs(record.startDate) : null,
      endDate: record.endDate ? dayjs(record.endDate) : null,
    })
    setContractModalOpen(true)
  }
  const handleDeleteContract = (id) => { setContracts(prev => prev.filter(c => c.id !== id)); message.success('合約已刪除') }
  const handleSaveContract = () => {
    contractForm.validateFields().then(values => {
      const data = { ...values, startDate: values.startDate?.format('YYYY-MM-DD') || '', endDate: values.endDate?.format('YYYY-MM-DD') || '', equipmentIds: [] }
      if (editingContract) {
        setContracts(prev => prev.map(c => c.id === editingContract.id ? { ...c, ...data } : c))
        message.success('合約已更新')
      } else {
        const newId = Math.max(...contracts.map(c => c.id), 0) + 1
        setContracts(prev => [...prev, { ...data, id: newId }])
        message.success('合約已新增')
      }
      setContractModalOpen(false)
    })
  }

  // Vendor CRUD
  const handleAddVendor = () => { setEditingVendor(null); vendorForm.resetFields(); setVendorModalOpen(true) }
  const handleEditVendor = (record) => { setEditingVendor(record); vendorForm.setFieldsValue(record); setVendorModalOpen(true) }
  const handleDeleteVendor = (id) => { setVendors(prev => prev.filter(v => v.id !== id)); message.success('廠商已刪除') }
  const handleSaveVendor = () => {
    vendorForm.validateFields().then(values => {
      if (editingVendor) {
        setVendors(prev => prev.map(v => v.id === editingVendor.id ? { ...v, ...values } : v))
        message.success('廠商已更新')
      } else {
        const newId = Math.max(...vendors.map(v => v.id), 0) + 1
        setVendors(prev => [...prev, { ...values, id: newId }])
        message.success('廠商已新增')
      }
      setVendorModalOpen(false)
    })
  }

  const contractColumns = [
    { title: '合約編號', dataIndex: 'contractNo', key: 'contractNo', width: 140 },
    { title: '合約名稱', dataIndex: 'name', key: 'name', ellipsis: true },
    { title: '履約廠商', dataIndex: 'vendor', key: 'vendor', width: 180 },
    { title: '年度', dataIndex: 'year', key: 'year', width: 70, sorter: (a, b) => a.year - b.year },
    { title: '合約起始日', dataIndex: 'startDate', key: 'startDate', width: 110 },
    { title: '合約結束日', dataIndex: 'endDate', key: 'endDate', width: 110 },
    { title: '保固(年)', dataIndex: 'warrantyYears', key: 'warrantyYears', width: 80 },
    { title: '類別', dataIndex: 'category', key: 'category', width: 90, render: c => <Tag color="blue">{c}</Tag> },
    { title: '金額', dataIndex: 'amount', key: 'amount', width: 120, render: a => `$${a?.toLocaleString()}`, sorter: (a, b) => a.amount - b.amount },
    {
      title: '操作', key: 'action', width: 120, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEditContract(record)} size="small">編輯</Button>
          <Popconfirm title="確定刪除？" onConfirm={() => handleDeleteContract(record.id)} okText="確定" cancelText="取消">
            <Button type="link" danger icon={<DeleteOutlined />} size="small">刪除</Button>
          </Popconfirm>
        </Space>
      )
    },
  ]

  const vendorColumns = [
    { title: '廠商名稱', dataIndex: 'name', key: 'name', width: 250 },
    { title: '聯絡人', dataIndex: 'contact', key: 'contact', width: 100 },
    { title: '電話', dataIndex: 'phone', key: 'phone', width: 140 },
    { title: 'Email', dataIndex: 'email', key: 'email', width: 220 },
    { title: '服務類型', dataIndex: 'serviceType', key: 'serviceType', width: 150 },
    { title: '地址', dataIndex: 'address', key: 'address', ellipsis: true },
    {
      title: '操作', key: 'action', width: 120,
      render: (_, record) => (
        <Space size="small">
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEditVendor(record)} size="small">編輯</Button>
          <Popconfirm title="確定刪除？" onConfirm={() => handleDeleteVendor(record.id)} okText="確定" cancelText="取消">
            <Button type="link" danger icon={<DeleteOutlined />} size="small">刪除</Button>
          </Popconfirm>
        </Space>
      )
    },
  ]

  return (
    <div className="page-container">
      <Tabs defaultActiveKey="contracts" items={[
        {
          key: 'contracts', label: '📋 合約列表',
          children: (
            <>
              <div className="filter-bar" style={{ marginBottom: 16 }}>
                <label>搜尋：</label>
                <Input placeholder="搜尋合約..." prefix={<SearchOutlined />} style={{ width: 260 }}
                  allowClear onChange={e => setContractSearch(e.target.value)} />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddContract}>新增合約</Button>
              </div>
              <Table dataSource={filteredContracts} columns={contractColumns} rowKey="id" size="small"
                scroll={{ x: 1300 }} pagination={{ pageSize: 10, showTotal: t => `共 ${t} 筆` }}
                style={{ background: '#16213e', borderRadius: 10 }} />
            </>
          )
        },
        {
          key: 'vendors', label: '🏢 維運廠商',
          children: (
            <>
              <div className="filter-bar" style={{ marginBottom: 16 }}>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddVendor}>新增廠商</Button>
              </div>
              <Table dataSource={vendors} columns={vendorColumns} rowKey="id" size="small"
                scroll={{ x: 1000 }} pagination={false}
                style={{ background: '#16213e', borderRadius: 10 }} />
            </>
          )
        },
      ]} />

      {/* Contract Modal */}
      <Modal title={editingContract ? '編輯合約' : '新增合約'} open={contractModalOpen}
        onCancel={() => setContractModalOpen(false)} onOk={handleSaveContract} width={640} okText="儲存" cancelText="取消">
        <Form form={contractForm} layout="vertical" style={{ marginTop: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="contractNo" label="合約編號" rules={[{ required: true }]}><Input placeholder="例：KL-2025-001" /></Form.Item>
            <Form.Item name="name" label="合約名稱" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="vendor" label="履約廠商" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="year" label="年度"><InputNumber style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="startDate" label="合約起始日"><DatePicker style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="endDate" label="合約結束日"><DatePicker style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="warrantyYears" label="保固年限"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="category" label="合約類別">
              <Select options={[{ label: '設備建置', value: '設備建置' }, { label: '維運服務', value: '維運服務' }, { label: '設備更新', value: '設備更新' }]} />
            </Form.Item>
            <Form.Item name="amount" label="合約金額"><InputNumber min={0} style={{ width: '100%' }} formatter={v => `$ ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} /></Form.Item>
          </div>
        </Form>
      </Modal>

      {/* Vendor Modal */}
      <Modal title={editingVendor ? '編輯廠商' : '新增廠商'} open={vendorModalOpen}
        onCancel={() => setVendorModalOpen(false)} onOk={handleSaveVendor} width={540} okText="儲存" cancelText="取消">
        <Form form={vendorForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="廠商名稱" rules={[{ required: true }]}><Input /></Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="contact" label="聯絡人"><Input /></Form.Item>
            <Form.Item name="phone" label="電話"><Input /></Form.Item>
            <Form.Item name="email" label="Email"><Input /></Form.Item>
            <Form.Item name="serviceType" label="服務類型"><Input /></Form.Item>
          </div>
          <Form.Item name="address" label="地址"><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
