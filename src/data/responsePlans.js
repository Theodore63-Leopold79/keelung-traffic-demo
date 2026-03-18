const mockResponsePlans = [
  { id: 1, planNo: 'PLAN-001', name: '壅塞應變計畫(高)', eventType: 'congestion', cmsContent: '前方路段壅塞，請改道行駛', notifyUnits: ['基隆市交通警察隊', '基隆市交通處'], description: '啟動CMS看板顯示壅塞資訊，通知交通警察前往疏導，調整鄰近路口號誌時制', isBound: true, createdBy: '系統管理員', createdAt: '2025-06-01' },
  { id: 2, planNo: 'PLAN-002', name: '車禍事故應變計畫', eventType: 'accident', cmsContent: '前方發生交通事故，請減速慢行', notifyUnits: ['基隆市交通警察隊', '基隆市消防局', '基隆市衛生局'], description: '自動通報警察、消防與醫療單位，啟動CMS告警，通知鄰近路口疏導', isBound: true, createdBy: '系統管理員', createdAt: '2025-06-01' },
  { id: 3, planNo: 'PLAN-003', name: '緊急車輛優先通行計畫', eventType: 'priority', cmsContent: '緊急車輛通行中，請禮讓', notifyUnits: ['基隆市交通處號誌中心'], description: '自動調整號誌為綠燈優先，CMS提示用路人禮讓，事後恢復原號誌時制', isBound: true, createdBy: '系統管理員', createdAt: '2025-06-01' },
  { id: 4, planNo: 'PLAN-004', name: '壅塞應變計畫(中)', eventType: 'congestion', cmsContent: '前方車流量較大，請注意行車安全', notifyUnits: ['基隆市交通處'], description: 'CMS看板顯示車流資訊，不派遣警力', isBound: false, createdBy: '王大明', createdAt: '2025-07-15' },
  { id: 5, planNo: 'PLAN-005', name: '人工通報車禍處理計畫', eventType: 'accident', cmsContent: '前方有交通事故處理中', notifyUnits: ['基隆市交通警察隊'], description: '通知轄區派出所及交通警察前往處理', isBound: false, createdBy: '李小華', createdAt: '2025-08-01' },
  { id: 6, planNo: 'PLAN-006', name: '輕微事故記錄計畫', eventType: 'accident', cmsContent: '', notifyUnits: ['值班人員'], description: '記錄事件資訊，通知值班人員知悉', isBound: false, createdBy: '張明志', createdAt: '2025-09-01' },
];

export default mockResponsePlans;
