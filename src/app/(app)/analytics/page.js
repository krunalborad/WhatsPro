"use client";
import { useApi } from "@/lib/client";
import { Bars, LineChart } from "@/components/charts";

export default function Analytics() {
  const a = useApi("/api/analytics").data, d = useApi("/api/dashboard?range=30").data;
  if (!a || !d) return <div className="empty">Loading analytics...</div>;
  const peak = a.byHour.indexOf(Math.max(...a.byHour)), max = Math.max(...a.automations.map((x) => x.hits), 1);
  const Kpi = ({ label, value }) => <div className="card"><div className="mut">{label}</div><div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>{value}</div></div>;
  return (
    <div className="page">
      <div className="pagehead"><div><h1>Analytics</h1><p className="mut">How customers reach you and how much the bot handles.</p></div></div>
      <div className="stats" style={{ marginBottom: 16 }}>
        <Kpi label="Conversations (all time)" value={a.conversations} /><Kpi label="Handled by automation" value={`${a.automationRate}%`} />
        <Kpi label="Needed a human" value={`${a.handoverRate}%`} /><Kpi label="Busiest hour (IST)" value={`${peak}:00`} />
      </div>
      <div className="r2" style={{ marginBottom: 16 }}>
        <section className="card"><div className="head"><h3>Messages per day (30 days)</h3></div><LineChart labels={d.series.labels} series={[{ name: "Total", color: "#2563eb", data: d.series.total }, { name: "Auto", color: "#22d3ee", data: d.series.auto }]} /></section>
        <section className="card"><div className="head"><h3>Top automations</h3></div>
          {a.automations.map((x) => <div key={x.name} style={{ marginBottom: 12 }}><div className="row"><span>{x.name}</span><span className="sp" /><b>{x.hits}</b></div><div className="bar"><i style={{ width: `${(x.hits / max) * 100}%` }} /></div></div>)}</section>
      </div>
      <section className="card"><div className="head"><h3>When customers message you (hour of day, IST)</h3></div><Bars data={a.byHour} labels={a.byHour.map((_, i) => `${i}h`)} /></section>
    </div>
  );
}
