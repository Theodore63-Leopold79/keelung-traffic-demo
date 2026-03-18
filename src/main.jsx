import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ConfigProvider, theme } from 'antd'
import zhTW from 'antd/locale/zh_TW'
import App from './App'
import './App.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ConfigProvider
      locale={zhTW}
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#00b4d8',
          colorBgContainer: '#16213e',
          colorBgElevated: '#1a1a2e',
          colorBgLayout: '#0f0f1a',
          borderRadius: 8,
          fontFamily: "'Noto Sans TC', -apple-system, BlinkMacSystemFont, sans-serif",
        },
        components: {
          Layout: { siderBg: '#0a0a1a', headerBg: '#16213e' },
          Menu: { darkItemBg: '#0a0a1a', darkSubMenuItemBg: '#0a0a1a', darkItemSelectedBg: 'rgba(0,180,216,0.15)' },
          Table: { headerBg: '#1a2744', rowHoverBg: 'rgba(0,180,216,0.08)' },
          Card: { colorBgContainer: '#16213e' },
        }
      }}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ConfigProvider>
  </React.StrictMode>
)
