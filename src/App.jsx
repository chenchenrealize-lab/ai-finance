import { useState, useEffect, useRef } from 'react';

// ========== Mock Data ==========
const USER_PROFILE = {
  name: '理财用户',
  riskLevel: '稳健型',
  experience: '1年+',
  totalAssets: 50000,
  holdingFunds: 4,
  totalReturn: 1280,
};

const MOCK_FUNDS = [
  {
    id: 'F001', name: '天弘增利短债A', code: '007823', type: '短债',
    returnRate1Y: 3.82, returnRate3M: 1.12, maxDrawdown: -0.35, dailyReturn: 0.012,
    volume: 128.5, fee: 0, minHold: '7天', riskLevel: '低',
    trend: [100, 100.2, 100.5, 100.3, 100.8, 101.0, 100.9, 101.2, 101.5, 101.8, 102.0, 102.3, 102.1, 102.5, 103.0],
    scores: { profit: 78, stability: 92, liquidity: 88, costPerf: 95 },
  },
  {
    id: 'F002', name: '招商产业债券A', code: '217022', type: '短债',
    returnRate1Y: 4.15, returnRate3M: 1.35, maxDrawdown: -0.52, dailyReturn: 0.015,
    volume: 86.3, fee: 0.06, minHold: '30天', riskLevel: '低',
    trend: [100, 100.3, 100.1, 100.6, 100.9, 101.2, 101.0, 101.5, 101.8, 102.1, 102.5, 102.8, 103.0, 103.4, 103.8],
    scores: { profit: 85, stability: 85, liquidity: 75, costPerf: 88 },
  },
  {
    id: 'F003', name: '易方达中短债A', code: '110027', type: '中短债',
    returnRate1Y: 3.65, returnRate3M: 0.98, maxDrawdown: -0.28, dailyReturn: 0.010,
    volume: 210.7, fee: 0.04, minHold: '7天', riskLevel: '低',
    trend: [100, 100.1, 100.3, 100.5, 100.4, 100.7, 100.9, 101.0, 101.2, 101.1, 101.4, 101.6, 101.8, 102.0, 102.2],
    scores: { profit: 72, stability: 95, liquidity: 90, costPerf: 92 },
  },
  {
    id: 'F004', name: '富国信用债A', code: '000191', type: '信用债',
    returnRate1Y: 4.38, returnRate3M: 1.42, maxDrawdown: -0.78, dailyReturn: 0.016,
    volume: 55.2, fee: 0.08, minHold: '30天', riskLevel: '中低',
    trend: [100, 100.4, 100.2, 100.8, 101.2, 101.0, 101.5, 101.8, 102.2, 102.0, 102.6, 103.0, 103.2, 103.8, 104.1],
    scores: { profit: 88, stability: 72, liquidity: 70, costPerf: 82 },
  },
  {
    id: 'F005', name: '博时裕盈纯债A', code: '002926', type: '纯债',
    returnRate1Y: 3.28, returnRate3M: 0.85, maxDrawdown: -0.22, dailyReturn: 0.009,
    volume: 167.8, fee: 0.03, minHold: '无限制', riskLevel: '低',
    trend: [100, 100.1, 100.2, 100.3, 100.4, 100.5, 100.6, 100.8, 100.9, 101.0, 101.1, 101.2, 101.4, 101.5, 101.7],
    scores: { profit: 65, stability: 98, liquidity: 95, costPerf: 94 },
  },
  {
    id: 'F006', name: '工银瑞信双利A', code: '485111', type: '混合债',
    returnRate1Y: 4.52, returnRate3M: 1.58, maxDrawdown: -1.15, dailyReturn: 0.018,
    volume: 42.1, fee: 0.10, minHold: '90天', riskLevel: '中低',
    trend: [100, 100.5, 100.2, 101.0, 101.5, 101.2, 101.8, 102.3, 102.0, 102.8, 103.2, 103.0, 103.8, 104.2, 104.5],
    scores: { profit: 92, stability: 60, liquidity: 55, costPerf: 75 },
  },
];

const MOCK_HISTORY = [
  {
    id: 'H001', date: '2026-02-15', query: '推荐稳健的债券基金',
    summary: '筛选出6只低回撤债券基金，建议短债+信用债组合配置',
    tags: ['短债', '信用债'], confidence: 'high',
    detail: '根据您的稳健型风险偏好，从2,847只债券基金中筛选出6只符合条件的产品。建议以短债为主、信用债为辅的组合配置方式，总配置比例控制在总资产的60%以内。',
  },
  {
    id: 'H002', date: '2026-01-20', query: '最近利率下降对我持仓有影响吗',
    summary: '利率下行利好债券，你持有的债基短期内有正面影响，但长期需关注信用风险',
    tags: ['利率分析', '持仓诊断'], confidence: 'high',
    detail: '央行近期降息0.25%，对债券市场整体利好。您持有的4只基金中，短债类受益最明显，中长期建议关注信用债的违约风险变化。',
  },
  {
    id: 'H003', date: '2025-12-08', query: '有5万闲钱怎么配置',
    summary: '建议60%短债+20%货基+20%指数定投，当前市场波动需注意控制权益仓位',
    tags: ['资产配置', '定投'], confidence: 'medium',
    detail: '当前市场波动较大，建议保守配置：3万元配置短债基金获取稳健收益，1万元放入货币基金保持流动性，1万元用于指数基金定投长期布局。',
  },
  {
    id: 'H004', date: '2025-11-15', query: '现在适合买黄金ETF吗',
    summary: '黄金近期波动较大，多空观点分歧明显，建议参考持牌投顾的专业意见',
    tags: ['黄金', 'ETF'], confidence: 'low',
    detail: '黄金ETF近3个月波动率达到15%，市场多空分歧严重。鉴于当前不确定性较高，AI无法给出高置信度建议，建议您咨询持牌投资顾问获取专业意见。',
  },
];

const HOT_QUESTIONS = [
  '推荐收益稳健，收益率不错的债券',
  '有10万闲钱怎么配置比较好',
  '市场波动大，我的持仓要调整吗',
];

// ========== CSS Keyframes (injected once) ==========
const STYLE_ID = 'ai-finance-keyframes';
function injectKeyframes() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;800&display=swap');
    @keyframes fadeInUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
    @keyframes fadeInLeft { from { opacity:0; transform:translateX(-10px); } to { opacity:1; transform:translateX(0); } }
    @keyframes dotPulse {
      0%,80%,100% { transform:scale(0.6); opacity:0.4; }
      40% { transform:scale(1); opacity:1; }
    }
    @keyframes ringFill { from { stroke-dashoffset: 282.74; } }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    ::-webkit-scrollbar { width: 0; height: 0; }
  `;
  document.head.appendChild(style);
}

// ========== Color Constants ==========
const C = {
  primary: '#1677ff', primaryDark: '#0958d9',
  red: '#cf1322', green: '#52c41a', orange: '#fa8c16', purple: '#722ed1',
  text: '#333333', gray: '#999999', bg: '#f5f6fa', white: '#ffffff',
  border: '#f0f0f0', confGreen: '#52c41a', confOrange: '#fa8c16', confRed: '#ff4d4f',
};

// ========== Utility Components ==========
function Sparkline({ data, width = 80, height = 24, color = C.red }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const points = data.map((v, i) =>
    `${(i / (data.length - 1)) * width},${height - ((v - min) / range) * (height - 4) - 2}`
  ).join(' ');
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ScoreRing({ score, size = 60, color = C.primary, label }) {
  const r = (size - 8) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.border} strokeWidth="5" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease', animation: 'ringFill 1s ease forwards' }} />
        <text x={size / 2} y={size / 2} textAnchor="middle" dominantBaseline="central"
          style={{ transform: 'rotate(90deg)', transformOrigin: 'center', fontSize: 14, fontWeight: 700, fill: color }}>
          {score}
        </text>
      </svg>
      {label && <span style={{ fontSize: 11, color: C.gray }}>{label}</span>}
    </div>
  );
}

function TrendChart({ data, width = 280, height = 120 }) {
  if (!data || data.length < 2) return null;
  const padding = { top: 10, right: 10, bottom: 20, left: 35 };
  const w = width - padding.left - padding.right;
  const h = height - padding.top - padding.bottom;
  const min = Math.min(...data) - 0.2;
  const max = Math.max(...data) + 0.2;
  const range = max - min || 1;
  const points = data.map((v, i) => ({
    x: padding.left + (i / (data.length - 1)) * w,
    y: padding.top + h - ((v - min) / range) * h,
  }));
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const area = `${line} L${points[points.length - 1].x},${padding.top + h} L${points[0].x},${padding.top + h} Z`;
  const yTicks = [min, min + range / 2, max].map(v => v.toFixed(1));
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {yTicks.map((v, i) => {
        const y = padding.top + h - (i / 2) * h;
        return (
          <g key={i}>
            <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke={C.border} strokeWidth="1" />
            <text x={padding.left - 4} y={y + 3} textAnchor="end" fontSize="10" fill={C.gray}>{v}</text>
          </g>
        );
      })}
      <path d={area} fill="url(#areaGrad)" />
      <path d={line} fill="none" stroke={C.red} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={i === points.length - 1 ? 3 : 0} fill={C.red} />
      ))}
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.red} stopOpacity="0.15" />
          <stop offset="100%" stopColor={C.red} stopOpacity="0.02" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function ConfidenceBadge({ level, showText = true }) {
  const map = {
    high: { color: C.confGreen, bg: '#f6ffed', icon: '\u{1F7E2}', label: '高置信度', text: '市场环境稳定，数据充分支撑本次筛选结果' },
    medium: { color: C.confOrange, bg: '#fff7e6', icon: '\u{1F7E1}', label: '中置信度', text: '近期债市波动加大，建议关注回撤风险' },
    low: { color: C.confRed, bg: '#fff1f0', icon: '\u{1F534}', label: '低置信度', text: '当前市场不确定性较高，建议咨询专业投顾' },
  };
  const c = map[level] || map.high;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px',
      background: c.bg, borderRadius: 6, fontSize: 12, color: c.color, fontWeight: 500 }}>
      <span>{c.icon}</span>
      <span>{c.label}</span>
      {showText && <span style={{ color: C.gray, fontWeight: 400 }}>：{c.text}</span>}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', gap: 4, padding: '8px 12px' }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 8, height: 8, borderRadius: '50%', background: C.gray,
          animation: `dotPulse 1.4s ${i * 0.2}s infinite ease-in-out`,
        }} />
      ))}
    </div>
  );
}

// ========== Tab Icons (simple SVG) ==========
function TabIcon({ name, active }) {
  const color = active ? C.primary : C.gray;
  const icons = {
    home: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    chat: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
    history: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    profile: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
      </svg>
    ),
  };
  return icons[name] || null;
}

// ========== Pages ==========

// --- Home Page ---
function HomePage({ onNavigate, onAskQuestion }) {
  return (
    <div style={{ flex: 1, overflowY: 'auto', background: C.bg }}>
      {/* Asset Card */}
      <div style={{
        margin: 16, padding: 20, borderRadius: 16,
        background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)',
        color: '#fff', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
          <span style={{ fontSize: 12, padding: '2px 8px', background: 'rgba(255,255,255,0.2)', borderRadius: 4 }}>{USER_PROFILE.riskLevel}</span>
          <span style={{ fontSize: 12, opacity: 0.8 }}>投资经验 {USER_PROFILE.experience}</span>
        </div>
        <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4 }}>总资产（元）</div>
        <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 12 }}>
          {USER_PROFILE.totalAssets.toLocaleString()}
        </div>
        <div style={{ display: 'flex', gap: 24, fontSize: 13 }}>
          <div>
            <span style={{ opacity: 0.7 }}>累计收益 </span>
            <span style={{ fontWeight: 700 }}>+{USER_PROFILE.totalReturn.toLocaleString()}元</span>
          </div>
          <div>
            <span style={{ opacity: 0.7 }}>持有基金 </span>
            <span style={{ fontWeight: 700 }}>{USER_PROFILE.holdingFunds}只</span>
          </div>
        </div>
      </div>

      {/* Feature Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, margin: '0 16px' }}>
        {[
          { icon: '\u{1F50D}', title: 'AI选基', desc: '智能筛选基金', color: '#e6f4ff', action: () => onNavigate('chat') },
          { icon: '\u{1F4CB}', title: '历史咨询', desc: '回顾过往建议', color: '#f6ffed', action: () => onNavigate('history') },
          { icon: '\u{1F4F0}', title: '事件解读', desc: '政策影响分析', color: '#fff7e6', action: () => onAskQuestion('最近有什么政策会影响我的持仓？') },
          { icon: '\u{1F4CA}', title: '持仓诊断', desc: '智能健康检查', color: '#f9f0ff', action: () => onAskQuestion('帮我诊断一下当前持仓') },
        ].map((item, i) => (
          <div key={i} onClick={item.action} style={{
            padding: 16, background: C.white, borderRadius: 14, cursor: 'pointer',
            border: `1px solid ${C.border}`, transition: 'transform 0.15s',
          }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: item.color,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, marginBottom: 8 }}>
              {item.icon}
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{item.title}</div>
            <div style={{ fontSize: 12, color: C.gray, marginTop: 2 }}>{item.desc}</div>
          </div>
        ))}
      </div>

      {/* Hot Questions */}
      <div style={{ margin: '16px 16px 8px', fontSize: 15, fontWeight: 700, color: C.text }}>
        {'\u{1F525}'} 热门问题
      </div>
      <div style={{ margin: '0 16px' }}>
        {HOT_QUESTIONS.map((q, i) => (
          <div key={i} onClick={() => onAskQuestion(q)} style={{
            padding: '14px 16px', background: C.white, borderRadius: 12, marginBottom: 8,
            border: `1px solid ${C.border}`, cursor: 'pointer', fontSize: 14, color: C.text,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span>{q}</span>
            <span style={{ color: C.gray, fontSize: 16 }}>&rsaquo;</span>
          </div>
        ))}
      </div>

      {/* Design Explanation */}
      <div style={{
        margin: 16, padding: 16, borderRadius: 14,
        background: 'linear-gradient(135deg, #e6f4ff 0%, #f0f5ff 100%)',
        border: '1px solid #bae0ff',
      }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.primaryDark, marginBottom: 10 }}>
          {'\u{1F4A1}'} 蚂小财3.0 核心升级
        </div>
        {[
          { icon: '\u{1F50D}', text: '候选池+多维排序：不只给1个答案，给筛选框架' },
          { icon: '\u{1F6E1}\uFE0F', text: '风控框架：每次推荐附带回撤/配置/持有期建议' },
          { icon: '\u{1F3AF}', text: '置信度标签：AI主动标注确定性，不确定时降级处理' },
          { icon: '\u{1F4CB}', text: '历史咨询：建议可回溯，服务有连续性' },
        ].map((item, i) => (
          <div key={i} style={{ fontSize: 12, color: '#555', marginBottom: 6, display: 'flex', gap: 6 }}>
            <span>{item.icon}</span><span>{item.text}</span>
          </div>
        ))}
      </div>
      <div style={{ height: 16 }} />
    </div>
  );
}

// --- Chat Page ---
function ChatPage({ initialQuestion, onViewFund }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState('idle'); // idle, parsing, reasoning, result
  const [reasoningStep, setReasoningStep] = useState(0);
  const [sortBy, setSortBy] = useState('comprehensive');
  const scrollRef = useRef(null);
  const hasTriggered = useRef(false);

  const reasoningSteps = [
    '解析筛选条件：稳健 → 回撤<1%，收益不错 → 年化>3%',
    '结合用户画像：稳健型，风险偏好低',
    '从全市场2,847只债券基金中筛选...',
    '找到6只符合条件，正在多维度评估',
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, phase, reasoningStep]);

  const startConversation = (question) => {
    const q = question || input.trim();
    if (!q) return;
    setInput('');
    setMessages([{ role: 'user', content: q }]);
    setPhase('parsing');
    setTimeout(() => {
      setMessages(prev => [...prev, {
        role: 'ai', type: 'parsing',
        content: { productType: '债券基金', returnReq: '稳健、收益率不错', riskPref: '低风险' },
      }]);
      setPhase('reasoning');
      setReasoningStep(0);
    }, 800);
  };

  useEffect(() => {
    if (phase === 'reasoning' && reasoningStep < reasoningSteps.length) {
      const timer = setTimeout(() => setReasoningStep(prev => prev + 1), 700);
      return () => clearTimeout(timer);
    }
    if (phase === 'reasoning' && reasoningStep >= reasoningSteps.length) {
      setTimeout(() => setPhase('result'), 500);
    }
  }, [phase, reasoningStep]);

  useEffect(() => {
    if (initialQuestion && !hasTriggered.current) {
      hasTriggered.current = true;
      setTimeout(() => startConversation(initialQuestion), 300);
    }
  }, [initialQuestion]);

  const getSortedFunds = () => {
    const funds = [...MOCK_FUNDS];
    switch (sortBy) {
      case 'return': return funds.sort((a, b) => b.returnRate1Y - a.returnRate1Y);
      case 'risk': return funds.sort((a, b) => b.maxDrawdown - a.maxDrawdown);
      default: return funds;
    }
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.bg }}>
      {/* Header */}
      <div style={{ padding: '12px 16px', background: C.white, borderBottom: `1px solid ${C.border}`,
        fontSize: 16, fontWeight: 700, textAlign: 'center', color: C.text }}>
        AI智能选基
      </div>

      {/* Messages */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        {messages.length === 0 && phase === 'idle' && (
          <div style={{ textAlign: 'center', marginTop: 40, color: C.gray, fontSize: 14 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>{'\u{1F916}'}</div>
            <div>你好！我是蚂小财AI助手</div>
            <div style={{ marginTop: 4 }}>告诉我你的理财需求，我来帮你筛选</div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
            marginBottom: 12, animation: 'fadeInUp 0.3s ease',
          }}>
            {msg.role === 'ai' && (
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: C.primary,
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 8,
                fontSize: 16, flexShrink: 0, color: '#fff' }}>
                {'\u{1F916}'}
              </div>
            )}
            {msg.role === 'user' ? (
              <div style={{
                maxWidth: '75%', padding: '10px 14px', borderRadius: '18px 18px 4px 18px',
                background: C.primary, color: '#fff', fontSize: 14, lineHeight: 1.5,
              }}>
                {msg.content}
              </div>
            ) : msg.type === 'parsing' ? (
              <div style={{
                maxWidth: '85%', padding: 14, borderRadius: '4px 18px 18px 18px',
                background: C.white, border: `1px solid ${C.border}`,
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)', fontSize: 13,
              }}>
                <div style={{ fontWeight: 700, marginBottom: 8, color: C.text }}>
                  {'\u{1F4CB}'} 需求解析确认
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {Object.entries(msg.content).map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', gap: 8 }}>
                      <span style={{ color: C.gray, minWidth: 70 }}>
                        {{ productType: '产品类型', returnReq: '收益要求', riskPref: '风险偏好' }[k]}
                      </span>
                      <span style={{ color: C.text, fontWeight: 500 }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ))}

        {/* Reasoning Steps */}
        {phase === 'reasoning' && (
          <div style={{ display: 'flex', marginBottom: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: C.primary,
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 8,
              fontSize: 16, flexShrink: 0, color: '#fff' }}>
              {'\u{1F916}'}
            </div>
            <div style={{
              padding: 14, borderRadius: '4px 18px 18px 18px', background: C.white,
              border: `1px solid ${C.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              fontSize: 13, maxWidth: '85%',
            }}>
              <div style={{ fontWeight: 700, marginBottom: 10, color: C.text }}>
                {'\u2699\uFE0F'} AI分析中...
              </div>
              {reasoningSteps.slice(0, reasoningStep).map((step, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 6, marginBottom: 6, animation: 'fadeInLeft 0.4s ease',
                  color: C.text,
                }}>
                  <span style={{ color: C.green }}>{'\u2705'}</span>
                  <span>{step}</span>
                </div>
              ))}
              {reasoningStep < reasoningSteps.length && <TypingIndicator />}
            </div>
          </div>
        )}

        {/* Result Panel */}
        {phase === 'result' && (
          <div style={{ animation: 'fadeInUp 0.3s ease' }}>
            <div style={{ display: 'flex', marginBottom: 12 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: C.primary,
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 8,
                fontSize: 16, flexShrink: 0, color: '#fff' }}>
                {'\u{1F916}'}
              </div>
              <div style={{
                flex: 1, padding: 14, borderRadius: '4px 18px 18px 18px', background: C.white,
                border: `1px solid ${C.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 8 }}>
                  {'\u{1F50D}'} 共检索到 {MOCK_FUNDS.length} 只符合条件的债券基金
                </div>

                {/* Confidence Badge */}
                <div style={{ marginBottom: 12 }}>
                  <ConfidenceBadge level="high" />
                </div>

                {/* Sort Buttons */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                  {[
                    { key: 'comprehensive', label: '综合' },
                    { key: 'return', label: '收益' },
                    { key: 'risk', label: '风险' },
                  ].map(s => (
                    <div key={s.key} onClick={() => setSortBy(s.key)} style={{
                      padding: '5px 14px', borderRadius: 10, fontSize: 12, cursor: 'pointer', fontWeight: 500,
                      background: sortBy === s.key ? C.primary : '#f0f0f0',
                      color: sortBy === s.key ? '#fff' : C.gray,
                      transition: 'all 0.2s',
                    }}>
                      {s.label}{sortBy === s.key ? ' \u2713' : ''}
                    </div>
                  ))}
                </div>

                {/* Fund List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {getSortedFunds().map(fund => (
                    <div key={fund.id} onClick={() => onViewFund(fund)} style={{
                      padding: 12, borderRadius: 12, background: C.bg, cursor: 'pointer',
                      border: `1px solid ${C.border}`, transition: 'background 0.15s',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{fund.name}</div>
                          <div style={{ fontSize: 11, color: C.gray, marginTop: 2 }}>
                            {fund.type} \u00B7 费率{fund.fee === 0 ? '0%' : fund.fee + '%'}
                          </div>
                        </div>
                        <Sparkline data={fund.trend} color={fund.returnRate1Y >= 0 ? C.red : C.green} />
                      </div>
                      <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
                        <div>
                          <span style={{ color: C.gray }}>近1年 </span>
                          <span style={{ color: C.red, fontWeight: 700, fontSize: 15 }}>+{fund.returnRate1Y}%</span>
                        </div>
                        <div>
                          <span style={{ color: C.gray }}>回撤 </span>
                          <span style={{ color: C.green, fontWeight: 600 }}>{fund.maxDrawdown}%</span>
                        </div>
                        <div>
                          <span style={{ color: C.gray }}>规模 </span>
                          <span style={{ color: C.text, fontWeight: 500 }}>{fund.volume}亿</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Risk Framework */}
                <div style={{ marginTop: 14, padding: 12, borderRadius: 12, background: '#fffbe6', border: '1px solid #ffe58f' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#d48806', marginBottom: 10 }}>
                    {'\u26A0\uFE0F'} 风控框架
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {[
                      { icon: '\u{1F4C9}', title: '回撤控制', text: '组合回撤控制在1%内' },
                      { icon: '\u{1F4B0}', title: '配置建议', text: '建议投入总资产60%以内' },
                      { icon: '\u23F1\uFE0F', title: '持有建议', text: '至少持有3个月' },
                      { icon: '\u{1F4CA}', title: '资金周期', text: '适合3个月以上闲钱' },
                    ].map((item, i) => (
                      <div key={i} style={{
                        padding: 10, background: C.white, borderRadius: 10,
                        border: `1px solid ${C.border}`,
                      }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: C.text, marginBottom: 4 }}>
                          {item.icon} {item.title}
                        </div>
                        <div style={{ fontSize: 11, color: C.gray, lineHeight: 1.4 }}>{item.text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{
        padding: '10px 16px 14px', background: C.white, borderTop: `1px solid ${C.border}`,
        display: 'flex', gap: 8,
      }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && startConversation()}
          placeholder="描述你的理财需求..."
          style={{
            flex: 1, padding: '10px 16px', borderRadius: 20, border: `1px solid ${C.border}`,
            fontSize: 14, outline: 'none', background: C.bg, color: C.text,
            fontFamily: 'inherit',
          }}
        />
        <div onClick={() => startConversation()} style={{
          width: 40, height: 40, borderRadius: '50%', background: C.primary,
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          flexShrink: 0,
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </div>
      </div>
    </div>
  );
}

// --- Fund Detail Page ---
function FundDetailPage({ fund, onBack }) {
  if (!fund) return null;
  const scoreColors = { profit: C.red, stability: C.green, liquidity: C.primary, costPerf: C.purple };
  const scoreLabels = { profit: '收益力', stability: '稳定性', liquidity: '流动性', costPerf: '性价比' };
  const overallScore = Math.round(
    (fund.scores.profit + fund.scores.stability + fund.scores.liquidity + fund.scores.costPerf) / 4
  );

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.bg }}>
      {/* Header */}
      <div style={{
        padding: '12px 16px', background: C.white, borderBottom: `1px solid ${C.border}`,
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <div onClick={onBack} style={{ cursor: 'pointer', fontSize: 20, color: C.text }}>&larr;</div>
        <div style={{ fontSize: 16, fontWeight: 700, color: C.text }}>基金详情</div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        {/* Basic Info */}
        <div style={{
          padding: 16, background: C.white, borderRadius: 16,
          border: `1px solid ${C.border}`, marginBottom: 12,
        }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: C.text, marginBottom: 4 }}>{fund.name}</div>
          <div style={{ fontSize: 12, color: C.gray, marginBottom: 12 }}>
            {fund.code} \u00B7 {fund.type} \u00B7 费率{fund.fee === 0 ? '0%' : fund.fee + '%'} \u00B7 最低持有{fund.minHold}
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <div>
              <div style={{ fontSize: 11, color: C.gray }}>近1年收益</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: C.red }}>+{fund.returnRate1Y}%</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: C.gray }}>近3月收益</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: C.red }}>+{fund.returnRate3M}%</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: C.gray }}>最大回撤</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: C.green }}>{fund.maxDrawdown}%</div>
            </div>
          </div>
        </div>

        {/* Trend Chart */}
        <div style={{
          padding: 16, background: C.white, borderRadius: 16,
          border: `1px solid ${C.border}`, marginBottom: 12,
        }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }}>收益走势</div>
          <TrendChart data={fund.trend} width={311} height={140} />
        </div>

        {/* AI Score Ring */}
        <div style={{
          padding: 16, background: C.white, borderRadius: 16,
          border: `1px solid ${C.border}`, marginBottom: 12,
        }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 4 }}>AI 综合评分</div>
          <div style={{ fontSize: 12, color: C.gray, marginBottom: 16 }}>基于收益、风险、流动性、费率综合评估</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <ScoreRing score={overallScore} size={72} color={C.primary} label="综合" />
            <div style={{ flex: 1, display: 'flex', justifyContent: 'space-around' }}>
              {Object.entries(fund.scores).map(([k, v]) => (
                <ScoreRing key={k} score={v} size={56} color={scoreColors[k]} label={scoreLabels[k]} />
              ))}
            </div>
          </div>
        </div>

        {/* Fund Info */}
        <div style={{
          padding: 16, background: C.white, borderRadius: 16,
          border: `1px solid ${C.border}`, marginBottom: 12,
        }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }}>基金信息</div>
          {[
            { label: '基金代码', value: fund.code },
            { label: '基金类型', value: fund.type },
            { label: '风险等级', value: fund.riskLevel },
            { label: '基金规模', value: fund.volume + '亿' },
            { label: '费率', value: fund.fee === 0 ? '0%（免费）' : fund.fee + '%' },
            { label: '最低持有', value: fund.minHold },
            { label: '日收益率', value: '+' + fund.dailyReturn + '%' },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', padding: '8px 0',
              borderBottom: i < 6 ? `1px solid ${C.border}` : 'none', fontSize: 13,
            }}>
              <span style={{ color: C.gray }}>{item.label}</span>
              <span style={{ color: C.text, fontWeight: 500 }}>{item.value}</span>
            </div>
          ))}
        </div>

        {/* Risk Match */}
        <div style={{
          padding: 16, background: C.white, borderRadius: 16,
          border: `1px solid ${C.border}`, marginBottom: 16,
        }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }}>
            {'\u{1F6E1}\uFE0F'} 风险匹配分析
          </div>
          <div style={{ fontSize: 12, color: C.gray, marginBottom: 12 }}>
            基于你的稳健型风险偏好个性化分析
          </div>
          {[
            {
              icon: fund.riskLevel === '低' ? '\u2705' : '\u26A0\uFE0F',
              text: `该基金风险等级为「${fund.riskLevel}」，${fund.riskLevel === '低' ? '与你的稳健型偏好匹配' : '略高于你的风险偏好，请谨慎考虑'}`,
            },
            {
              icon: Math.abs(fund.maxDrawdown) <= 0.5 ? '\u2705' : '\u26A0\uFE0F',
              text: `最大回撤${fund.maxDrawdown}%，${Math.abs(fund.maxDrawdown) <= 0.5 ? '在可接受范围内' : '波动偏大，注意控制仓位'}`,
            },
            {
              icon: '\u{1F4CA}',
              text: `建议在总资产中配置不超过${fund.riskLevel === '低' ? '20' : '15'}%`,
            },
            {
              icon: '\u23F0',
              text: `建议最低持有${fund.minHold === '7天' ? '3个月' : '6个月'}以获取稳定收益`,
            },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', gap: 8, padding: '8px 12px', marginBottom: 6,
              background: C.bg, borderRadius: 10, fontSize: 12, color: C.text, lineHeight: 1.5,
            }}>
              <span style={{ flexShrink: 0 }}>{item.icon}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- History Page ---
function HistoryPage() {
  const [expanded, setExpanded] = useState(null);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.bg }}>
      {/* Header */}
      <div style={{
        padding: '12px 16px', background: C.white, borderBottom: `1px solid ${C.border}`,
        fontSize: 16, fontWeight: 700, textAlign: 'center', color: C.text,
      }}>
        历史咨询
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        {/* Stats */}
        <div style={{
          display: 'flex', gap: 12, marginBottom: 16,
        }}>
          <div style={{
            flex: 1, padding: 14, background: C.white, borderRadius: 14,
            border: `1px solid ${C.border}`, textAlign: 'center',
          }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: C.primary }}>{MOCK_HISTORY.length}</div>
            <div style={{ fontSize: 12, color: C.gray, marginTop: 2 }}>历史咨询次数</div>
          </div>
          <div style={{
            flex: 1, padding: 14, background: C.white, borderRadius: 14,
            border: `1px solid ${C.border}`, textAlign: 'center',
          }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.primary }}>{MOCK_HISTORY[0].date}</div>
            <div style={{ fontSize: 12, color: C.gray, marginTop: 2 }}>最近咨询日期</div>
          </div>
        </div>

        {/* History Cards */}
        {MOCK_HISTORY.map((item, i) => (
          <div key={item.id} onClick={() => setExpanded(expanded === item.id ? null : item.id)} style={{
            padding: 14, background: C.white, borderRadius: 14, marginBottom: 10,
            border: `1px solid ${C.border}`, cursor: 'pointer',
            animation: `fadeInUp 0.3s ease ${i * 0.1}s both`,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: C.gray }}>{item.date}</span>
              <ConfidenceBadge level={item.confidence} showText={false} />
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 6 }}>
              &ldquo;{item.query}&rdquo;
            </div>
            <div style={{ fontSize: 13, color: '#555', lineHeight: 1.5, marginBottom: 8 }}>
              {item.summary}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {item.tags.map(tag => (
                <span key={tag} style={{
                  padding: '2px 8px', borderRadius: 6, background: '#f0f5ff',
                  color: C.primary, fontSize: 11, fontWeight: 500,
                }}>
                  {tag}
                </span>
              ))}
            </div>
            {expanded === item.id && (
              <div style={{
                marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.border}`,
                fontSize: 12, color: '#666', lineHeight: 1.6,
                animation: 'fadeInUp 0.3s ease',
              }}>
                <div style={{ fontWeight: 600, marginBottom: 4, color: C.text }}>完整记录：</div>
                {item.detail}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Profile Page ---
function ProfilePage() {
  const menuItems = [
    { icon: '\u{1F464}', label: '个人信息', desc: '查看和编辑个人资料' },
    { icon: '\u{1F512}', label: '风险评测', desc: '重新评估风险偏好' },
    { icon: '\u{1F514}', label: '消息通知', desc: '推送和提醒设置' },
    { icon: '\u{1F6E1}\uFE0F', label: '安全设置', desc: '密码和验证管理' },
    { icon: '\u2753', label: '帮助与反馈', desc: '常见问题和意见反馈' },
    { icon: '\u2139\uFE0F', label: '关于蚂小财', desc: 'v3.0 \u00B7 AI理财助手体验升级' },
  ];

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.bg }}>
      {/* Header */}
      <div style={{
        padding: '12px 16px', background: C.white, borderBottom: `1px solid ${C.border}`,
        fontSize: 16, fontWeight: 700, textAlign: 'center', color: C.text,
      }}>
        我的
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {/* User Card */}
        <div style={{
          margin: 16, padding: 20, borderRadius: 16,
          background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)',
          color: '#fff', display: 'flex', alignItems: 'center', gap: 14,
        }}>
          <div style={{
            width: 52, height: 52, borderRadius: '50%', background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
          }}>
            {'\u{1F464}'}
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800 }}>{USER_PROFILE.name}</div>
            <div style={{ fontSize: 12, opacity: 0.8, marginTop: 2 }}>
              {USER_PROFILE.riskLevel} \u00B7 投资经验{USER_PROFILE.experience}
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div style={{ display: 'flex', margin: '0 16px 16px', gap: 8 }}>
          {[
            { label: '总资产', value: USER_PROFILE.totalAssets.toLocaleString() + '元' },
            { label: '持有基金', value: USER_PROFILE.holdingFunds + '只' },
            { label: '累计收益', value: '+' + USER_PROFILE.totalReturn.toLocaleString() + '元', color: C.red },
          ].map((item, i) => (
            <div key={i} style={{
              flex: 1, padding: 12, background: C.white, borderRadius: 12,
              border: `1px solid ${C.border}`, textAlign: 'center',
            }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: item.color || C.text }}>{item.value}</div>
              <div style={{ fontSize: 11, color: C.gray, marginTop: 2 }}>{item.label}</div>
            </div>
          ))}
        </div>

        {/* Menu Items */}
        <div style={{ margin: '0 16px', background: C.white, borderRadius: 14, border: `1px solid ${C.border}`, overflow: 'hidden' }}>
          {menuItems.map((item, i) => (
            <div key={i} style={{
              padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12,
              borderBottom: i < menuItems.length - 1 ? `1px solid ${C.border}` : 'none',
              cursor: 'pointer',
            }}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, color: C.text, fontWeight: 500 }}>{item.label}</div>
                <div style={{ fontSize: 11, color: C.gray, marginTop: 1 }}>{item.desc}</div>
              </div>
              <span style={{ color: C.gray, fontSize: 14 }}>&rsaquo;</span>
            </div>
          ))}
        </div>
        <div style={{ height: 16 }} />
      </div>
    </div>
  );
}

// ========== Main App ==========
export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedFund, setSelectedFund] = useState(null);
  const [chatQuestion, setChatQuestion] = useState(null);

  useEffect(() => { injectKeyframes(); }, []);

  const handleNavigate = (tab) => {
    setActiveTab(tab);
    setSelectedFund(null);
  };

  const handleAskQuestion = (question) => {
    setChatQuestion(question);
    setActiveTab('chat');
    setSelectedFund(null);
  };

  const handleViewFund = (fund) => {
    setSelectedFund(fund);
  };

  const tabs = [
    { key: 'home', label: '首页', icon: 'home' },
    { key: 'chat', label: 'AI对话', icon: 'chat' },
    { key: 'history', label: '历史咨询', icon: 'history' },
    { key: 'profile', label: '我的', icon: 'profile' },
  ];

  const renderPage = () => {
    if (selectedFund) {
      return <FundDetailPage fund={selectedFund} onBack={() => setSelectedFund(null)} />;
    }
    switch (activeTab) {
      case 'home': return <HomePage onNavigate={handleNavigate} onAskQuestion={handleAskQuestion} />;
      case 'chat': return <ChatPage key={chatQuestion} initialQuestion={chatQuestion} onViewFund={handleViewFund} />;
      case 'history': return <HistoryPage />;
      case 'profile': return <ProfilePage />;
      default: return <HomePage onNavigate={handleNavigate} onAskQuestion={handleAskQuestion} />;
    }
  };

  return (
    <div style={{
      width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      fontFamily: '"Noto Sans SC", -apple-system, sans-serif',
    }}>
      {/* Phone Shell */}
      <div style={{
        width: 375, height: 812, borderRadius: 40, overflow: 'hidden',
        background: C.white, boxShadow: '0 20px 80px rgba(0,0,0,0.15)',
        display: 'flex', flexDirection: 'column', position: 'relative',
        border: '8px solid #1a1a2e',
      }}>
        {/* Status Bar */}
        <div style={{
          height: 44, background: C.white, display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', padding: '0 20px', flexShrink: 0,
        }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>9:41</span>
          <div style={{
            width: 80, height: 24, borderRadius: 12, background: '#1a1a2e',
            margin: '0 auto', position: 'absolute', left: '50%', transform: 'translateX(-50%)', top: 8,
          }} />
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <svg width="16" height="12" viewBox="0 0 16 12">
              <rect x="0" y="6" width="3" height="6" rx="1" fill={C.text} />
              <rect x="4" y="4" width="3" height="8" rx="1" fill={C.text} />
              <rect x="8" y="2" width="3" height="10" rx="1" fill={C.text} />
              <rect x="12" y="0" width="3" height="12" rx="1" fill={C.text} />
            </svg>
            <svg width="20" height="12" viewBox="0 0 20 12">
              <rect x="0" y="0" width="16" height="12" rx="2" fill="none" stroke={C.text} strokeWidth="1.5" />
              <rect x="2" y="2" width="10" height="8" rx="1" fill={C.text} />
              <rect x="17" y="3" width="3" height="6" rx="1" fill={C.text} />
            </svg>
          </div>
        </div>

<div
  style={{
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    WebkitOverflowScrolling: "touch",
    paddingBottom: 80,
  }}
>
  {renderPage()}
</div>

        {/* Bottom Tab Bar */}
        {!selectedFund && (
          <div style={{
            height: 60, background: C.white, borderTop: `1px solid ${C.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-around',
            flexShrink: 0, paddingBottom: 4,
          }}>
            {tabs.map(tab => (
              <div key={tab.key} onClick={() => {
                if (tab.key === 'chat') setChatQuestion(null);
                handleNavigate(tab.key);
              }} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                cursor: 'pointer', padding: '4px 12px',
              }}>
                <TabIcon name={tab.icon} active={activeTab === tab.key} />
                <span style={{
                  fontSize: 10, fontWeight: activeTab === tab.key ? 600 : 400,
                  color: activeTab === tab.key ? C.primary : C.gray,
                }}>
                  {tab.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
