import React, { useState } from 'react'
import { Table, Button, Modal, Form, Input, Select, Tag, Space, Popconfirm, message, Tabs, Tooltip } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, LockOutlined } from '@ant-design/icons'
import initialRules from '../data/rules'
import initialPlans from '../data/responsePlans'

const typeLabels = { congestion: '交通壅塞', accident: '交通事故', priority: '優先通行' }
const typeColors = { congestion: '#faad14', accident: '#ff4d4f', priority: '#52c41a' }
const levelLabels = { high: '高', medium: '中', low: '低' }

export default function EventRules() {
  const [rules, setRules] = useState([...initialRules])
  const [plans, setPlans] = useState([...initialPlans])
  const [ruleModalOpen, setRuleModalOpen] = useState(false)
  const [editingRule, setEditingRule] = useState(null)
  const [ruleForm] = Form.useForm()
  const [planModalOpen, setPlanModalOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState(null)
  const [planForm] = Form.useForm()
  const [ruleSearch, setRuleSearch] = useState('')
  const [planSearch, setPlanSearch] = useState('')

  // Rule CRUD
  const filteredRules = rules.filter(r =>
    !ruleSearch || r.ruleNo.includes(ruleSearch) || r.content.includes(ruleSearch)
  )
  const handleAddRule = () => {
    setEditingRule(null); ruleForm.resetFields()
    ruleForm.setFieldsValue({ eventType: 'congestion', eventLevel: 'medium' })
    setRuleModalOpen(true)
  }
  const handleEditRule = (r) => { setEditingRule(r); ruleForm.setFieldsValue(r); setRuleModalOpen(true) }
  const handleDeleteRule = (id) => { setRules(prev => prev.filter(r => r.id !== id)); message.success('規則已刪除') }
  const handleSaveRule = () => {
    ruleForm.validateFields().then(values => {
      if (editingRule) {
        setRules(prev => prev.map(r => r.id === editingRule.id ? { ...r, ...values } : r))
        message.success('規則已更新')
      } else {
        const newId = Math.max(...rules.map(r => r.id), 0) + 1
        setRules(prev => [...prev, { ...values, id: newId, ruleNo: `RULE-${String(newId).padStart(3, '0')}`, isBound: false, createdBy: '系統管理員', createdAt: new Date().toISOString().slice(0, 10) }])
        message.success('規則已新增')
      }
      setRuleModalOpen(false)
    })
  }

  // Plan CRUD
  const filteredPlans = plans.filter(p =>
    !planSearch || p.planNo.includes(planSearch) || p.name.includes(planSearch)
  )
  const handleAddPlan = () => {
    setEditingPlan(null); planForm.resetFields()
    planForm.setFieldsValue({ eventType: 'congestion' })
    setPlanModalOpen(true)
  }
  const handleEditPlan = (p) => { setEditingPlan(p); planForm.setFieldsValue({ ...p, notifyUnits: p.notifyUnits?.join(', ') }); setPlanModalOpen(true) }
  const handleDeletePlan = (id) => { setPlans(prev => prev.filter(p => p.id !== id)); message.success('反應計畫已刪除') }
  const handleSavePlan = () => {
    planForm.validateFields().then(values => {
      const data = { ...values, notifyUnits: values.notifyUnits?.split(',').map(s => s.trim()).filter(Boolean) || [] }
      if (editingPlan) {
        setPlans(prev => prev.map(p => p.id === editingPlan.id ? { ...p, ...data } : p))
        message.success('反應計畫已更新')
      } else {
        const newId = Math.max(...plans.map(p => p.id), 0) + 1
        setPlans(prev => [...prev, { ...data, id: newId, planNo: `PLAN-${String(newId).padStart(3, '0')}`, isBound: false, createdBy: '系統管理員', createdAt: new Date().toISOString().slice(0, 10) }])
        message.success('反應計畫已新增')
      }
      setPlanModalOpen(false)
    })
  }

  const ruleColumns = [
    { title: '規則編號', dataIndex: 'ruleNo', width: 110 },
    { title: '事件類型', dataIndex: 'eventType', width: 100, render: t => <Tag color={typeColors[t]} style={{ border: 'none' }}>{typeLabels[t]}</Tag> },
    { title: '事件等級', dataIndex: 'eventLevel', width: 80, render: l => <Tag>{levelLabels[l]}</Tag> },
    { title: '規則內容', dataIndex: 'content', ellipsis: true },
    { title: '反應計畫', dataIndex: 'responsePlanId', width: 100, render: id => id ? `PLAN-${String(id).padStart(3, '0')}` : '-' },
    { title: '綁定', dataIndex: 'isBound', width: 70, render: b => b ? <Tag color="red"><LockOutlined /> 已綁定</Tag> : <Tag>未綁定</Tag> },
    { title: '建立者', dataIndex: 'createdBy', width: 100 },
    {
      title: '操作', width: 120, render: (_, r) => (
        <Space size="small">
          {r.isBound ? (
            <Tooltip title="已綁定事件，無法編輯"><Button type="link" disabled icon={<EditOutlined />} size="small">編輯</Button></Tooltip>
          ) : (
            <Button type="link" icon={<EditOutlined />} onClick={() => handleEditRule(r)} size="small">編輯</Button>
          )}
          {r.isBound ? (
            <Tooltip title="已綁定事件，無法刪除"><Button type="link" disabled danger icon={<DeleteOutlined />} size="small">刪除</Button></Tooltip>
          ) : (
            <Popconfirm title="確定刪除？" onConfirm={() => handleDeleteRule(r.id)} okText="確定" cancelText="取消">
              <Button type="link" danger icon={<DeleteOutlined />} size="small">刪除</Button>
            </Popconfirm>
          )}
        </Space>
      )
    },
  ]

  const planColumns = [
    { title: '計畫編號', dataIndex: 'planNo', width: 110 },
    { title: '計畫名稱', dataIndex: 'name', width: 200 },
    { title: '事件類型', dataIndex: 'eventType', width: 100, render: t => <Tag color={typeColors[t]} style={{ border: 'none' }}>{typeLabels[t]}</Tag> },
    { title: 'CMS 發布內容', dataIndex: 'cmsContent', ellipsis: true },
    { title: '通知單位', dataIndex: 'notifyUnits', width: 200, render: u => u?.join(', ') || '-' },
    { title: '綁定', dataIndex: 'isBound', width: 70, render: b => b ? <Tag color="red"><LockOutlined /> 已綁定</Tag> : <Tag>未綁定</Tag> },
    {
      title: '操作', width: 120, render: (_, p) => (
        <Space size="small">
          {p.isBound ? (
            <Tooltip title="已綁定，無法編輯"><Button type="link" disabled icon={<EditOutlined />} size="small">編輯</Button></Tooltip>
          ) : (
            <Button type="link" icon={<EditOutlined />} onClick={() => handleEditPlan(p)} size="small">編輯</Button>
          )}
          {p.isBound ? (
            <Tooltip title="已綁定，無法刪除"><Button type="link" disabled danger icon={<DeleteOutlined />} size="small">刪除</Button></Tooltip>
          ) : (
            <Popconfirm title="確定刪除？" onConfirm={() => handleDeletePlan(p.id)} okText="確定" cancelText="取消">
              <Button type="link" danger icon={<DeleteOutlined />} size="small">刪除</Button>
            </Popconfirm>
          )}
        </Space>
      )
    },
  ]

  return (
    <div className="page-container">
      <Tabs defaultActiveKey="rules" items={[
        {
          key: 'rules', label: '📐 規則列表',
          children: (<>
            <div className="filter-bar" style={{ marginBottom: 16 }}>
              <label>搜尋：</label>
              <Input placeholder="搜尋規則..." prefix={<SearchOutlined />} style={{ width: 240 }}
                allowClear onChange={e => setRuleSearch(e.target.value)} />
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAddRule}>新增規則</Button>
            </div>
            <Table dataSource={filteredRules} columns={ruleColumns} rowKey="id" size="small"
              scroll={{ x: 1000 }} pagination={{ pageSize: 10, showTotal: t => `共 ${t} 筆` }}
              style={{ background: '#16213e', borderRadius: 10 }} />
          </>)
        },
        {
          key: 'plans', label: '📋 反應計畫列表',
          children: (<>
            <div className="filter-bar" style={{ marginBottom: 16 }}>
              <label>搜尋：</label>
              <Input placeholder="搜尋反應計畫..." prefix={<SearchOutlined />} style={{ width: 240 }}
                allowClear onChange={e => setPlanSearch(e.target.value)} />
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAddPlan}>新增反應計畫</Button>
            </div>
            <Table dataSource={filteredPlans} columns={planColumns} rowKey="id" size="small"
              scroll={{ x: 1000 }} pagination={{ pageSize: 10, showTotal: t => `共 ${t} 筆` }}
              style={{ background: '#16213e', borderRadius: 10 }} />
          </>)
        },
      ]} />

      {/* Rule Modal */}
      <Modal title={editingRule ? '編輯規則' : '新增規則'} open={ruleModalOpen}
        onCancel={() => setRuleModalOpen(false)} onOk={handleSaveRule} width={560} okText="儲存" cancelText="取消">
        <Form form={ruleForm} layout="vertical" style={{ marginTop: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="eventType" label="事件類型" rules={[{ required: true }]}>
              <Select options={Object.entries(typeLabels).map(([k, v]) => ({ label: v, value: k }))} />
            </Form.Item>
            <Form.Item name="eventLevel" label="事件等級" rules={[{ required: true }]}>
              <Select options={[{ label: '高', value: 'high' }, { label: '中', value: 'medium' }, { label: '低', value: 'low' }]} />
            </Form.Item>
          </div>
          <Form.Item name="content" label="規則內容" rules={[{ required: true }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="responsePlanId" label="對應反應計畫">
            <Select allowClear placeholder="選擇反應計畫"
              options={plans.map(p => ({ label: `${p.planNo} - ${p.name}`, value: p.id }))} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Plan Modal */}
      <Modal title={editingPlan ? '編輯反應計畫' : '新增反應計畫'} open={planModalOpen}
        onCancel={() => setPlanModalOpen(false)} onOk={handleSavePlan} width={560} okText="儲存" cancelText="取消">
        <Form form={planForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="計畫名稱" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="eventType" label="事件類型" rules={[{ required: true }]}>
            <Select options={Object.entries(typeLabels).map(([k, v]) => ({ label: v, value: k }))} />
          </Form.Item>
          <Form.Item name="cmsContent" label="CMS 發布內容"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="notifyUnits" label="通知單位 (逗號分隔)"><Input placeholder="例：基隆市交通警察隊, 基隆市消防局" /></Form.Item>
          <Form.Item name="description" label="說明"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
