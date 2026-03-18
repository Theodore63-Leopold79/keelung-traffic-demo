import React, { useState } from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Typography } from 'antd'
import {
  VideoCameraOutlined,
  ToolOutlined,
  FileProtectOutlined,
  AlertOutlined,
  HistoryOutlined,
  SettingOutlined,
  DashboardOutlined,
} from '@ant-design/icons'
import EquipmentMonitor from './pages/EquipmentMonitor'
import EquipmentList from './pages/EquipmentList'
import ContractManagement from './pages/ContractManagement'
import EventMonitor from './pages/EventMonitor'
import EventHistory from './pages/EventHistory'
import EventRules from './pages/EventRules'

const { Sider, Content, Header } = Layout
const { Title } = Typography

const menuItems = [
  {
    key: 'equipment',
    icon: <VideoCameraOutlined />,
    label: '設備管理',
    children: [
      { key: '/equipment/monitor', icon: <DashboardOutlined />, label: '即時監控' },
      { key: '/equipment/list', icon: <ToolOutlined />, label: '設備資料管理' },
      { key: '/equipment/contracts', icon: <FileProtectOutlined />, label: '合約管理' },
    ],
  },
  {
    key: 'events',
    icon: <AlertOutlined />,
    label: '事件反應管理',
    children: [
      { key: '/events/monitor', icon: <DashboardOutlined />, label: '即時監控' },
      { key: '/events/history', icon: <HistoryOutlined />, label: '歷史事件紀錄' },
      { key: '/events/rules', icon: <SettingOutlined />, label: '管理策略' },
    ],
  },
]

export default function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  const getPageTitle = () => {
    const pathMap = {
      '/equipment/monitor': '設備即時監控',
      '/equipment/list': '設備資料管理',
      '/equipment/contracts': '合約管理',
      '/events/monitor': '事件即時監控',
      '/events/history': '歷史事件紀錄',
      '/events/rules': '管理策略',
    }
    return pathMap[location.pathname] || '交通控制決策輔助平台'
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={240}
        style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="logo-container">
          <div className="logo-icon">🚦</div>
          {!collapsed && (
            <div className="logo-text">
              <div className="logo-title">基隆市交通控制</div>
              <div className="logo-subtitle">決策輔助平台</div>
            </div>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          defaultOpenKeys={['equipment', 'events']}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header className="main-header">
          <Title level={4} style={{ color: '#e0e0e0', margin: 0 }}>{getPageTitle()}</Title>
          <div className="header-info">
            <span className="header-time">{new Date().toLocaleString('zh-TW')}</span>
            <span className="header-user">👤 系統管理員</span>
          </div>
        </Header>
        <Content className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/equipment/monitor" replace />} />
            <Route path="/equipment/monitor" element={<EquipmentMonitor />} />
            <Route path="/equipment/list" element={<EquipmentList />} />
            <Route path="/equipment/contracts" element={<ContractManagement />} />
            <Route path="/events/monitor" element={<EventMonitor />} />
            <Route path="/events/history" element={<EventHistory />} />
            <Route path="/events/rules" element={<EventRules />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  )
}
