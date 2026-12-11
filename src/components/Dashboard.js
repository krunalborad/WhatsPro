"use client";
import Link from "next/link";
import { useState } from "react";
import { MessageSquare, UserPlus, CheckCircle2, Clock, BarChart3, Send, Workflow, FileText, Sparkles, MessageCircle, UserRound, Zap, Target } from "lucide-react";
import { useApi, ago } from "@/lib/client";
import { LineChart, Spark, Donut, Ring } from "./charts";
import ChatPanel from "./ChatPanel";

const TYPE_META = { TEXT: ["Text", "#2563eb"], IMAGE: ["Images", "#22d3ee"], DOCUMENT: ["Documents", "#f59e0b"], OTHER: ["Others", "#fb923c"] };

function Stat({ icon: Icon, label, color, bg, value, unit = "", change, good = "up", spark }) {
  const better = good === "up" ? change >= 0 : change <= 0;
  return (
    <div className="card stat">
      <div className="lab"><span className="ic" style={{ background: bg, color }}><Icon /></span>{label}</div>
      <div className="v">{value.toLocaleString("en-IN")}{unit}<span className={better ? "up" : "dn"}>{change >= 0 ? "▲" : "▼"} {Math.abs(change)}%</span></div>
      <div className="foot"><span>vs last month</span><Spark data={spark} color={color} /></div>
    </div>
  );
}

export default function Dashboard({ name }) {
  const [range, setRange] = useState(30);
  const { data: d } = useApi(`/api/dashboard?range=${range}`, { interval: 8000 });
  const { data: ins } = useApi("/api/insights");
  if (!d) return <div className="empty">Loading dashboard...</div>;
  const st = d.stats, total = d.types.reduce((a, t) => a + t.count, 0) || 1;
  const parts = ["TEXT", "IMAGE", "DOCUMENT", "OTHER"].map((k) => ({ label: TYPE_META[k][0], color: TYPE_META[k][1], value: d.types.find((t) => t.type === k)?.count || 0 }));
  const goalPct = Math.round((d.goal.current / d.goal.target) * 100);
  const kb = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : n);
  return (
    <div className="dash">
      <div className="stack">
        <section className="card hero">
          <div><h1>Welcome back, {name}! 👋</h1><p className="mut">Here&apos;s what&apos;s happening with your WhatsApp business today.</p></div>
          <div className="conn" style={{ color: d.business.connected ? "var(--green)" : "var(--orange)" }}>
            <MessageCircle size={18} /> {d.business.connected ? "Connected" : "Demo mode"}
            <small>{d.business.waNumber || "No number set"} ●</small>
          </div>
        </section>

        <div className="stats">
          <Stat icon={MessageSquare} label="Total Conversations" color="#2563eb" bg="#e8f0ff" value={st.conversations.value} change={st.conversations.change} spark={st.conversations.spark} />
          <Stat icon={UserPlus} label="New Contacts" color="#7c3aed" bg="#f1ebff" value={st.contacts.value} change={st.contacts.change} spark={st.contacts.spark} />
          <Stat icon={CheckCircle2} label="Automated Replies" color="#16a34a" bg="#e7f8ee" value={st.automated.value} change={st.automated.change} spark={st.automated.spark} />
          <Stat icon={Clock} label="Response Time" color="#f59e0b" bg="#fff4dc" value={st.response.value} unit="s" change={st.response.change} good="down" spark={st.response.spark} />
        </div>

        <div className="r2">
          <section className="card">
            <div className="head"><h3><BarChart3 /> Conversation Overview</h3>
              <select className="sel" value={range} onChange={(e) => setRange(+e.target.value)} aria-label="Date range"><option value={7}>Last 7 Days</option><option value={30}>Last 30 Days</option><option value={90}>Last 90 Days</option></select>
            </div>
            <div className="legend"><span><i style={{ background: "#2563eb" }} />Total Messages</span><span><i style={{ background: "#22d3ee" }} />Automated Replies</span></div>
            <LineChart labels={d.series.labels} series={[{ name: "Total", color: "#2563eb", data: d.series.total }, { name: "Auto", color: "#22d3ee", data: d.series.auto }]} />
          </section>
          <section className="card">
            <div className="head"><h3>Message Types</h3></div>
            <div style={{ display: "grid", placeItems: "center" }}><Donut parts={parts} center={[kb(total), "Total"]} /></div>
            <div className="dlg">{parts.map((p) => <div key={p.label}><span><i style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: p.color, marginRight: 8 }} />{p.label}</span><b>{Math.round((p.value / total) * 100)}%</b></div>)}</div>
          </section>
        </div>

        <div className="r3">
          <section className="card ai">
            <div className="head"><h3 style={{ color: "#4f46e5" }}><Sparkles style={{ color: "#7c3aed" }} /> AI Insights</h3></div>
            <span className="tag">Powered by {ins?.poweredBy || "AI"}</span>
            <h4>{ins?.headline || "Analyzing your inbox..."}</h4>
            <p>{ins?.sub}</p>
            <Link href="/analytics" className="btn sm">View Details →</Link>
            <span className="bot" aria-hidden>🤖</span>
          </section>
          <section className="card">
            <div className="head"><h3><Zap /> Quick Actions</h3></div>
            <div className="qa">
              <Link href="/campaigns"><Send />Send Broadcast Message</Link>
              <Link href="/automations"><Workflow />Create Automation Flow</Link>
              <Link href="/analytics"><BarChart3 />View Analytics</Link>
              <Link href="/templates"><FileText />Manage Templates</Link>
            </div>
          </section>
        </div>

        <div className="r3">
          <section className="card">
            <div className="head"><h3><Zap /> Recent Activity</h3><Link href="/inbox" className="link">View All →</Link></div>
            {d.recent.map((r, i) => (
              <div className="act" key={i}>
                <span className="ic">{r.kind === "contact" ? <UserRound /> : r.kind === "auto" ? <CheckCircle2 /> : <MessageCircle />}</span>
                <div><b>{r.title}</b><small>{r.sub}</small></div><time>{ago(r.at)}</time>
              </div>
            ))}
          </section>
          <section className="card">
            <div className="head"><h3><Target /> Your Business Goals</h3><Link href="/settings" className="link">View Goals →</Link></div>
            <div className="goal">
              <Ring pct={goalPct} />
              <div style={{ flex: 1 }}>
                <b>Monthly Goal</b><p className="mut">Get {d.goal.target.toLocaleString("en-IN")} Conversations</p>
                <p style={{ margin: "8px 0 0", textAlign: "right", fontSize: 12 }}><b>{d.goal.current.toLocaleString("en-IN")}</b> / {d.goal.target.toLocaleString("en-IN")}</p>
                <div className="bar" style={{ marginTop: 4 }}><i style={{ width: `${Math.min(goalPct, 100)}%` }} /></div>
              </div>
            </div>
          </section>
        </div>
      </div>
      <ChatPanel layout="stack" limit={5} />
    </div>
  );
}
