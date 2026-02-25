import React, { useState, useEffect, useRef } from 'react';
import {
  ActivitySquare, LayoutGrid, Map as MapIcon, GitMerge, MessageSquare,
  BarChart3, Settings, ShieldAlert, Zap, Thermometer, Car, Plus, Navigation, BrainCircuit
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import './index.css';

// Feature 4: Autonomous RAG Chat
const RagChat = () => {
  const [log, setLog] = useState([
    { role: 'ai', text: "Hello, I am AstraMind Autonomous AI. Ask me about current policies, live city risks, or request resource optimizations." }
  ]);
  const [inp, setInp] = useState('');
  const endRef = useRef(null);

  const send = async () => {
    if (!inp.trim()) return;
    const msg = inp;
    setLog(p => [...p, { role: 'user', text: msg }]);
    setInp('');

    try {
      const res = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: msg })
      });
      const data = await res.json();
      setLog(p => [...p, { role: 'ai', text: data.response }]);
    } catch (e) {
      setLog(p => [...p, { role: 'ai', text: "Connection to simulation engine lost." }]);
    }
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [log]);

  return (
    <div className="chat-container glass-panel" style={{ padding: 0 }}>
      <div className="chat-log">
        {log.map((m, i) => (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={i} className={`chat-msg ${m.role}`}>
            <div style={{ fontWeight: 600, marginBottom: 4, display: 'flex', gap: 6, alignItems: 'center' }}>
              {m.role === 'ai' ? <><BrainCircuit size={16} /> AstraMind AI</> : 'Command Auth'}
            </div>
            {m.text}
          </motion.div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="chat-input">
        <input
          value={inp}
          onChange={e => setInp(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="e.g., 'What is the biggest risk right now?' or 'Suggest evacuation for North Area'"
        />
        <button onClick={send}>Send Command</button>
      </div>
    </div>
  );
}

// Feature 3: Cascading Simulator
const CascadeSimulator = () => {
  const [simRes, setSimRes] = useState(null);
  const [loading, setLoading] = useState(false);

  const trigger = async (event) => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, intensity: 85 })
      });
      const data = await res.json();
      setSimRes(data);
    } catch (e) { }
    setLoading(false);
  }

  return (
    <div className="glass-panel simulator-panel">
      <h2><GitMerge size={24} style={{ display: 'inline', marginRight: 10 }} /> Cascading Sandbox (NLP Dynamic Gen)</h2>
      <p style={{ color: 'var(--text-muted)' }}>Simulate catastrophic events relying on randomized algorithmic NLP permutations mapping to live data models.</p>

      <div className="event-triggers">
        <button className="trigger-btn" onClick={() => trigger("Category 4 Hurricane Hit")}>🌀 Hurricane Simulation</button>
        <button className="trigger-btn" onClick={() => trigger("Sustained 45°C Heatwave")}>☀️ Extreme Heatwave</button>
        <button className="trigger-btn" onClick={() => trigger("Cyberattack on Grid")}>⚡ Grid Cyber Breach</button>
      </div>

      {loading && <div style={{ padding: 40, textAlign: 'center' }}>Calculating compound AI variables...</div>}

      {simRes && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3>AI Prediction Timeline</h3>
            {simRes.cascade_graph.map((s, i) => (
              <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.1 }}
                key={i} className={`cascade-stage ${s.severity.toLowerCase()}`}>
                <div style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: '0.8rem' }}>{s.time}</div>
                <div>{s.event}</div>
                <div style={{ fontSize: '0.8rem', marginTop: 4, opacity: 0.8 }}>Affected: {s.affected}</div>
              </motion.div>
            ))}
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="glass-panel" style={{ background: 'rgba(239, 68, 68, 0.1)' }}>
              <h4>Estimated Damage</h4>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-red)' }}>{simRes.estimated_damage_cost}</div>
            </div>

            <div className="glass-panel" style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
              <h4>AI Recommendation</h4>
              <p style={{ color: 'white', marginTop: 10, lineHeight: 1.5 }}>{simRes.recommended_preemption}</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

// Subcomponent for Dashboard
const MetricItem = ({ icon: Icon, label, value, unit, isHighRisk }) => (
  <div className="metric-item">
    <Icon className={`metric-icon ${isHighRisk ? 'text-red' : ''}`} />
    <div className="metric-value">
      <span className="metric-label">{label}</span>
      <span className={`metric-number ${isHighRisk ? 'text-red' : ''}`}>
        {value}{unit}
      </span>
    </div>
  </div>
);

// Master App Layout
const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState({ status: 'waiting_for_data', zones: [], city_risk: 0 });
  const [charts, setCharts] = useState([]);

  useEffect(() => {
    let intId = setInterval(async () => {
      try {
        const res = await fetch('http://localhost:8000/api/data');
        const d = await res.json();
        setData(d);

        if (d.status === 'active' && d.zones.length > 0) {
          setCharts(prev => {
            const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const totalLoad = d.zones.reduce((sum, z) => sum + z.load_mw, 0);
            const avgPredict = d.zones.reduce((sum, z) => sum + (z.predictions?.power_1h || z.load_mw * 1.05), 0);

            const newData = { time: now, load: totalLoad, "predicted_load": avgPredict };
            return [...prev.slice(-20), newData];
          });
        }
      } catch (e) { }
    }, 1500);
    return () => clearInterval(intId);
  }, []);

  const navItems = [
    { id: 'dashboard', icon: LayoutGrid, label: 'Live Dashboard' },
    { id: 'map', icon: MapIcon, label: 'AI Risk Map & Fleet' },
    { id: 'simulator', icon: GitMerge, label: 'Cascade Simulator' },
    { id: 'rag', icon: MessageSquare, label: 'Autonomous Agents' },
    { id: 'analytics', icon: BarChart3, label: 'Predictive & Metrics' },
    { id: 'briefing', icon: ActivitySquare, label: 'Executive Briefing' },
    { id: 'drone', icon: Navigation, label: 'Drone Vision (CV)' },
    { id: 'ebs', icon: ShieldAlert, label: 'Public Broadcast (EBS)' },
    { id: 'market', icon: Zap, label: 'Energy Hub' }
  ];

  return (
    <div className="app-layout">
      {/* Sidebar Command Center */}
      <div className="sidebar-nav">
        <div className="brand">
          <ActivitySquare size={32} className="text-blue" />
          <h1>AstraMind</h1>
        </div>

        <div className="nav-links">
          {navItems.map(btn => (
            <div key={btn.id} onClick={() => setActiveTab(btn.id)} className={`nav-item ${activeTab === btn.id ? 'active' : ''}`}>
              <btn.icon size={20} /> {btn.label}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 'auto' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8 }}>CITY RISK INDEX</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${data.city_risk}%`, background: data.city_risk > 80 ? 'var(--accent-red)' : data.city_risk > 50 ? 'var(--accent-yellow)' : 'var(--accent-green)', transition: 'width 0.5s' }} />
            </div>
            <span style={{ fontWeight: 700 }}>{data.city_risk} / 100</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="main-view">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <h2>{navItems.find(n => n.id === activeTab)?.label}</h2>
          <div className="live-badge">
            <div className="pulse"></div> {data.status === 'active' ? 'LIVE DATA STREAM' : 'WAITING FOR DATA'}
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dashboard-grid">
            <div className="zone-grid" style={{ gridColumn: '1 / -1' }}>
              {data.zones.map((zone, i) => (
                <div key={i} className="glass-panel zone-card" style={zone.risk_score >= 80 ? { borderColor: 'rgba(239, 68, 68, 0.5)' } : {}}>
                  <div className="zone-header">
                    <span className="zone-name">{zone.zone}</span>
                    <span className={`risk-badge ${zone.risk_score >= 80 ? 'risk-high' : zone.risk_score >= 50 ? 'risk-med' : 'risk-low'}`}>
                      {zone.risk_score >= 80 ? 'CRITICAL' : zone.risk_score >= 50 ? 'WARNING' : 'NORMAL'}
                    </span>
                  </div>

                  <div className="metrics-grid">
                    <MetricItem icon={Zap} label="Grid Load" value={zone.load_mw} unit=" MW" isHighRisk={zone.load_mw > 1200} />
                    <MetricItem icon={Thermometer} label="Weather" value={zone.temperature_c} unit="°C" isHighRisk={zone.temperature_c >= 38} />
                    <MetricItem icon={Car} label="Traffic" value={zone.congestion_level} unit="%" isHighRisk={zone.congestion_level >= 80} />
                    <MetricItem icon={ActivitySquare} label="ICU Cap" value={zone.icu_capacity_percent} unit="%" isHighRisk={zone.icu_capacity_percent >= 90} />
                  </div>

                  {/* Embedded Mini Forecast */}
                  {zone.predictions && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                      <div><span style={{ color: 'var(--text-muted)' }}>+1h Power:</span> {Math.round(zone.predictions.power_1h)}MW</div>
                      <div><span style={{ color: 'var(--text-muted)' }}>+6h Power:</span> {Math.round(zone.predictions.power_6h)}MW</div>
                      <div><span style={{ color: 'var(--text-muted)' }}>24h Health Risk:</span> {Math.round(zone.predictions.health_risk)}%</div>
                    </div>
                  )}

                  {zone.ai_analysis !== "✅ Systems Normal. No intervention required." && (
                    <div style={{ marginTop: 12, padding: 12, background: 'rgba(239, 68, 68, 0.1)', borderRadius: 8, fontSize: '0.85rem', borderLeft: '3px solid var(--accent-red)' }}>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}><ShieldAlert size={14} style={{ display: 'inline', verticalAlign: 'text-bottom' }} /> AI Alert</div>
                      <p>{zone.ai_analysis}</p>

                      {/* Explainability Panel */}
                      {zone.explainability && zone.explainability.length > 0 && (
                        <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>AI REASONING LOG:</span>
                          <ul style={{ paddingLeft: 20, marginTop: 4, color: '#e2e8f0' }}>
                            {zone.explainability.map((ex, exi) => <li key={exi}>{ex}</li>)}
                          </ul>
                        </div>
                      )}

                      {/* Resource Recommendations */}
                      {zone.resources && zone.resources.length > 0 && (
                        <div style={{ marginTop: 8 }}>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>SUGGESTED DEPLOYMENTS:</span>
                          <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                            {zone.resources.map((res, ri) => (
                              <span key={ri} style={{ background: 'rgba(59, 130, 246, 0.2)', padding: '4px 8px', borderRadius: 4 }}>{res.type} &rarr; {res.location}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'simulator' && <CascadeSimulator />}
        {activeTab === 'rag' && <RagChat />}

        {activeTab === 'analytics' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Performance & AI Forecasting</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>
              <div className="glass-panel" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Incidents Prevented</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent-green)' }}>142</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--accent-green)' }}>↑ 12% vs last month</div>
              </div>
              <div className="glass-panel" style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Response Time Improved</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent-blue)' }}>+34%</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--accent-blue)' }}>vs baseline averages</div>
              </div>
              <div className="glass-panel" style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Resource Cost Savings</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent-yellow)' }}>$4.2M</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--accent-yellow)' }}>Saved across 4 major crises</div>
              </div>
            </div>

            <div className="glass-panel" style={{ height: 400, padding: 30 }}>
              <h3 style={{ marginBottom: 8 }}>Global City Power Demand vs AI Prediction Network (Next 1hr)</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 20 }}>Live feed tracking the aggregate energy load vs short-term AI predictive modeling across all major cities.</p>
              <div style={{ height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={charts}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickMargin={10} />
                    <YAxis stroke="#64748b" fontSize={11} tickMargin={10} domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{ background: 'rgba(15,17,26,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)' }}
                      itemStyle={{ fontWeight: 600 }}
                    />
                    <Line type="monotone" dataKey="load" stroke="#3b82f6" strokeWidth={3} dot={{ r: 3, fill: '#3b82f6', strokeWidth: 0 }} activeDot={{ r: 6 }} name="Actual Load (MW)" />
                    <Line type="monotone" dataKey="predicted_load" stroke="#ef4444" strokeWidth={3} strokeDasharray="5 5" dot={false} activeDot={{ r: 4 }} name="AI Forecast (MW)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'map' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} >
            <p style={{ marginBottom: 20 }}>Visual Intelligence Layer demonstrating compound risk scores and live autonomous fleet routing coordinates.</p>
            <div className="glass-panel" style={{ position: 'relative', height: 600, background: 'rgba(0,0,0,0.5)', overflow: 'hidden' }}>
              {/* Decorative Radar Lines */}
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 400, height: 400, border: '1px solid rgba(59,130,246,0.2)', borderRadius: '50%' }}></div>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 200, height: 200, border: '1px solid rgba(59,130,246,0.2)', borderRadius: '50%' }}></div>

              {data.zones.map((z, i) => {
                const x = i % 2 === 0 ? 25 : 65;
                const y = i < 2 ? 25 : 65;
                return (
                  <React.Fragment key={i}>
                    <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3, delay: i }} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, padding: 20, background: 'rgba(15,17,26,0.8)', border: `2px solid ${z.risk_score >= 80 ? '#ef4444' : z.risk_score >= 50 ? '#f59e0b' : '#10b981'}`, borderRadius: 12, backdropFilter: 'blur(10px)', zIndex: 5 }}>
                      <h3 style={{ fontSize: '1rem', marginBottom: 8 }}>{z.zone}</h3>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AI Risk: {z.risk_score}</div>
                      {z.risk_score >= 80 && <div className="pulse" style={{ position: 'absolute', top: -4, right: -4, width: 12, height: 12, background: 'var(--accent-red)' }}></div>}
                    </motion.div>

                    {/* Rendering dynamic fleet assets */}
                    {z.assets && z.assets.map((asset, a_i) => (
                      <motion.div key={asset.id}
                        animate={{
                          left: [`${x}%`, `${x + ((asset.lon - 72) * 5)}%`],
                          top: [`${y}%`, `${y + ((asset.lat - 19) * -5)}%`]
                        }}
                        transition={{ duration: 5, ease: "linear" }}
                        style={{ position: 'absolute', width: 20, height: 20, borderRadius: '50%', background: asset.type === 'Ambulance' ? '#ef4444' : '#f59e0b', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}
                        title={`${asset.id} - ${asset.status}`}
                      >
                        {asset.type === 'Ambulance' ? <ActivitySquare size={10} color="white" /> : <Zap size={10} color="white" />}
                      </motion.div>
                    ))}
                  </React.Fragment>
                )
              })}
            </div>
          </motion.div>
        )}

        {/* Feature 17: Executive Briefing */}
        {activeTab === 'briefing' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel" style={{ background: 'white', color: 'black', padding: '40px 60px', minHeight: 800, fontFamily: 'Arial, sans-serif' }}>
            <div style={{ borderBottom: '2px solid black', paddingBottom: 20, marginBottom: 30, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div>
                <h1 style={{ color: 'black', fontSize: '2.5rem', margin: 0 }}>COMMAND BRIEFING</h1>
                <div style={{ color: '#666', marginTop: 10 }}>Generated by AstraMind Autonomous Intelligence Layer</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong>DATE:</strong> {new Date().toLocaleDateString()}<br />
                <strong>TIME:</strong> {new Date().toLocaleTimeString()}
              </div>
            </div>

            <h3 style={{ textTransform: 'uppercase', borderBottom: '1px solid #ccc', paddingBottom: 5, color: '#0056b3' }}>1. Executive Summary</h3>
            <p style={{ lineHeight: 1.6, marginBottom: 20 }}>
              Over the past 24 hours, AstraMind has successfully mitigated {data.city_risk >= 80 ? 'multiple critical' : 'routine'} cascading infrastructural faults across 4 operational theater zones. The overall city system health factor is currently scoring at **{data.city_risk}/100**, indicating {data.city_risk >= 80 ? 'severe threat interventions required.' : 'stable operational bounds.'}
            </p>

            <h3 style={{ textTransform: 'uppercase', borderBottom: '1px solid #ccc', paddingBottom: 5, color: '#0056b3' }}>2. Highest Risk Zone Assessment</h3>
            {data.zones.filter(z => z.risk_score >= 80).length > 0 ? (
              data.zones.filter(z => z.risk_score >= 80).map((z, i) => (
                <div key={i} style={{ marginBottom: 20, background: '#fee2e2', padding: 15, borderRadius: 5, borderLeft: '4px solid #ef4444' }}>
                  <strong>ZONE:</strong> {z.zone} (Risk {z.risk_score})<br />
                  <strong>CAUSE:</strong> {z.ai_analysis}<br />
                  <strong>ACTION TAKEN:</strong> {z.resources?.map(r => r.type).join(", ") || "No direct physical deployment yet; logic monitoring."}
                </div>
              ))
            ) : (
              <p>No critical zones detected currently.</p>
            )}

            <h3 style={{ textTransform: 'uppercase', borderBottom: '1px solid #ccc', paddingBottom: 5, color: '#0056b3' }}>3. Aggregate Impact Metrics (Estimated)</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 15 }}>
              <tbody>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px 0', width: '70%' }}>Autonomous Dispatches Executed</td>
                  <td style={{ fontWeight: 'bold', textAlign: 'right' }}>142</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px 0' }}>Estimated Fiscal Damage Prevented</td>
                  <td style={{ fontWeight: 'bold', textAlign: 'right' }}>$4.2m USD</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px 0' }}>Power Surplus/Deficit Rating</td>
                  <td style={{ fontWeight: 'bold', textAlign: 'right', color: data.city_risk >= 80 ? 'red' : 'green' }}>{data.city_risk >= 80 ? 'CRITICAL DEFICIT' : 'STABLE'}</td>
                </tr>
              </tbody>
            </table>
            <div style={{ marginTop: 50, textAlign: 'center', fontSize: '0.8rem', color: '#999' }}>END OF BRIEFING. DO NOT DISTRIBUTE OUTSIDE CLASSIFIED CHANNELS.</div>
          </motion.div>
        )}

        {/* Feature 18: Live Drone Vision Panel */}
        {activeTab === 'drone' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <h2 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 10 }}>Real-Time Computer Vision Intelligence Feed</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {data.zones.map((z, i) => (
                <div key={i} className="glass-panel" style={{ height: 300, background: '#000', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 10, background: 'rgba(0,0,0,0.7)', padding: '4px 8px', borderRadius: 4, fontSize: '0.8rem' }}>
                    <div className="pulse" style={{ display: 'inline-block', width: 8, height: 8, background: 'red', marginRight: 6 }}></div>
                    DRONE-{i + 1} FEED: {z.zone}
                  </div>

                  {/* Simulated Visual Noise/Scan lines */}
                  <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.02) 2px, rgba(255,255,255,0.02) 4px)' }}></div>

                  {z.cv_detects && z.cv_detects.map((detect, dx) => (
                    detect !== "Standard Flow" && detect !== "No Anomalies Detected" && (
                      <motion.div key={dx}
                        initial={{ opacity: 0.5, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ repeat: Infinity, duration: 1, repeatType: 'reverse' }}
                        className="drone-box" style={{ position: 'absolute', left: `${20 + (dx * 10)}%`, top: `${30 + (dx * 20)}%`, width: 140, height: 100, zIndex: 5 }}>
                        <div style={{ position: 'absolute', bottom: -25, left: 0, background: 'rgba(239, 68, 68, 0.9)', color: 'white', fontSize: '0.65rem', padding: '2px 6px', whiteSpace: 'nowrap' }}>
                          {detect} [CONFIDENCE: {(Math.random() * (99 - 85) + 85).toFixed(1)}%]
                        </div>
                      </motion.div>
                    )
                  ))}

                  <div style={{ position: 'absolute', bottom: 10, right: 10, fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>
                    {new Date().toISOString()} | ALT: {(Math.random() * (400 - 380) + 380).toFixed(1)}m | CAM: FLIR THERMAL
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Feature 19: Emergency Broadcast System (EBS) */}
        {activeTab === 'ebs' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 800 }}>
            <div className="glass-panel" style={{ border: '1px solid rgba(239, 68, 68, 0.5)' }}>
              <h2 style={{ color: 'var(--accent-red)', marginBottom: 20 }}><ShieldAlert style={{ display: 'inline', verticalAlign: 'bottom' }} /> GLOBAL EMERGENCY BROADCAST</h2>
              <p style={{ marginBottom: 30, color: 'var(--text-muted)' }}>The AI Engine automatically drafts localized emergency notifications based on active threat vectors detected in the streams. Human authorization is required to push to civilian populations.</p>

              {data.zones.filter(z => z.risk_score >= 50).length > 0 ? (
                data.zones.filter(z => z.risk_score >= 50).map((z, i) => (
                  <div key={i} style={{ marginBottom: 24, background: 'rgba(0,0,0,0.3)', padding: 20, borderRadius: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 15 }}>
                      <span style={{ fontWeight: 700, color: '#f87171' }}>TARGET ZONE: {z.zone}</span>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>EST. POPULATION REACH: {Math.floor(z.risk_score * 12500).toLocaleString()}</span>
                    </div>
                    <textarea readOnly value={`URGENT: AstraMind AI has detected ${z.ai_analysis} Please take immediate precautionary measures. `} style={{ width: '100%', height: 80, background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', padding: 12, borderRadius: 4, resize: 'none' }}></textarea>
                    <div style={{ marginTop: 15, textAlign: 'right' }}>
                      <button className="ebs-btn" onClick={(e) => { e.target.innerText = "BROADCAST TRANSMITTED"; e.target.style.background = "var(--accent-green)"; e.target.style.borderColor = "var(--accent-green)"; e.target.style.boxShadow = "0 0 15px rgba(16, 185, 129, 0.5)" }}>
                        AUTHORIZE PUSH &rarr;
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ padding: 40, textAlign: 'center', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-green)', borderRadius: 8 }}>
                  ✅ NO CRITICAL ALERTS DRAFTED. ALL ZONES NOMINAL.
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Feature 20: Energy Market Tracker */}
        {activeTab === 'market' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 style={{ marginBottom: 20 }}>National Grid Integration & Market Bidding</h2>
            <div className="glass-panel">
              <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: 15 }}>City Zone</th>
                    <th style={{ padding: 15 }}>Local Deficit/Surplus</th>
                    <th style={{ padding: 15 }}>Live Market Price (MW/h)</th>
                    <th style={{ padding: 15 }}>AI Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.zones.map((z, i) => {
                    const deficit = z.load_mw > 1000;
                    return (
                      <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: 15 }}>{z.zone}</td>
                        <td style={{ padding: 15, color: deficit ? 'var(--accent-red)' : 'var(--accent-green)' }}>{deficit ? `-${Math.round(z.load_mw - 1000)} MW` : `+${Math.round(1000 - z.load_mw)} MW`}</td>
                        <td style={{ padding: 15, fontFamily: 'monospace', fontSize: '1.1rem' }}>${z.market_price_mw ? z.market_price_mw.toFixed(2) : '0.00'}</td>
                        <td style={{ padding: 15 }}>
                          {deficit ? (
                            <span style={{ background: 'rgba(239, 68, 68, 0.2)', padding: '4px 8px', borderRadius: 4, color: '#f87171', fontSize: '0.8rem' }}>AUTOBIDDING...</span>
                          ) : (
                            <span style={{ background: 'rgba(16, 185, 129, 0.2)', padding: '4px 8px', borderRadius: 4, color: '#34d399', fontSize: '0.8rem' }}>SELLING SURPLUS</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default App;
