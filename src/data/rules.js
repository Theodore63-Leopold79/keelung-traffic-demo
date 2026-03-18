const mockRules = [
  { id: 1, ruleNo: 'RULE-001', eventType: 'congestion', eventLevel: 'high', content: '當壅塞指數超過 80% 且持續 10 分鐘以上，自動啟動壅塞應變計畫', responsePlanId: 1, isBound: true, createdBy: '系統管理員', createdAt: '2025-06-01' },
  { id: 2, ruleNo: 'RULE-002', eventType: 'accident', eventLevel: 'high', content: 'AI偵測到車禍事件且信心值 > 85%，自動通報並啟動事故應變計畫', responsePlanId: 2, isBound: true, createdBy: '系統管理員', createdAt: '2025-06-01' },
  { id: 3, ruleNo: 'RULE-003', eventType: 'priority', eventLevel: 'high', content: '偵測到緊急車輛進入路口 500 公尺範圍內，自動調整號誌為綠燈優先', responsePlanId: 3, isBound: true, createdBy: '系統管理員', createdAt: '2025-06-01' },
  { id: 4, ruleNo: 'RULE-004', eventType: 'congestion', eventLevel: 'medium', content: '當壅塞指數超過 60% 且持續 15 分鐘以上，發送 CMS 告警訊息', responsePlanId: 4, isBound: false, createdBy: '王大明', createdAt: '2025-07-15' },
  { id: 5, ruleNo: 'RULE-005', eventType: 'congestion', eventLevel: 'low', content: '當壅塞指數超過 40%，記錄事件紀錄但不觸發應變', responsePlanId: null, isBound: false, createdBy: '王大明', createdAt: '2025-07-15' },
  { id: 6, ruleNo: 'RULE-006', eventType: 'accident', eventLevel: 'medium', content: '接獲人工通報車禍事件，通知交通警察前往處理', responsePlanId: 5, isBound: false, createdBy: '李小華', createdAt: '2025-08-01' },
  { id: 7, ruleNo: 'RULE-007', eventType: 'priority', eventLevel: 'medium', content: '偵測到特殊車輛(工程車等)，提供號誌建議但不自動調整', responsePlanId: null, isBound: false, createdBy: '李小華', createdAt: '2025-08-01' },
  { id: 8, ruleNo: 'RULE-008', eventType: 'accident', eventLevel: 'low', content: '輕微擦撞事件，記錄但僅通知值班人員', responsePlanId: 6, isBound: false, createdBy: '張明志', createdAt: '2025-09-01' },
];

export default mockRules;
