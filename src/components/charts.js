const smooth = (pts) => pts.map((p, i) => (i ? `C${(pts[i - 1][0] + p[0]) / 2},${pts[i - 1][1]} ${(pts[i - 1][0] + p[0]) / 2},${p[1]} ${p[0]},${p[1]}` : `M${p[0]},${p[1]}`)).join(" ");
const nice = (m) => { const p = Math.pow(10, Math.floor(Math.log10(m || 1))); return Math.ceil((m || 1) / p) * p; };

export function LineChart({ labels = [], series = [], h = 200 }) {
  const W = 640, L = 44, B = 26, T = 8, R = 10;
  const max = nice(Math.max(...series.flatMap((s) => s.data), 1));
  const x = (i) => L + (i * (W - L - R)) / Math.max(labels.length - 1, 1);
  const y = (v) => T + (1 - v / max) * (h - T - B);
  const step = Math.ceil(labels.length / 7);
  return (
    <svg viewBox={`0 0 ${W} ${h}`} width="100%" role="img" aria-label="Conversation overview chart">
      <defs>{series.map((s, i) => <linearGradient key={i} id={`g${i}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={s.color} stopOpacity=".22" /><stop offset="1" stopColor={s.color} stopOpacity="0" /></linearGradient>)}</defs>
      {[0, 1, 2, 3].map((k) => { const v = (max * k) / 3; return <g key={k}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line)" /><text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="10" fill="var(--mut)">{v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : Math.round(v)}</text></g>; })}
      {series.map((s, i) => {
        const pts = s.data.map((v, j) => [x(j), y(v)]);
        const d = smooth(pts);
        return <g key={s.name}><path d={`${d} L${x(s.data.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={`url(#g${i})`} /><path d={d} fill="none" stroke={s.color} strokeWidth="2.2" strokeLinecap="round" /></g>;
      })}
      {labels.map((l, i) => i % step === 0 && <text key={i} x={x(i)} y={h - 8} textAnchor="middle" fontSize="10" fill="var(--mut)">{l}</text>)}
    </svg>
  );
}

export function Spark({ data = [], color = "#2563eb", w = 96, h = 34 }) {
  const max = Math.max(...data, 1), min = Math.min(...data, 0);
  const pts = data.map((v, i) => [(i * w) / Math.max(data.length - 1, 1), h - 3 - ((v - min) / (max - min || 1)) * (h - 8)]);
  if (!pts.length) return null;
  const d = smooth(pts);
  return <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden><path d={`${d} L${w},${h} L0,${h} Z`} fill={color} opacity=".12" /><path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" /></svg>;
}

export function Donut({ parts = [], size = 140, center }) {
  const r = 52, c = 2 * Math.PI * r, total = parts.reduce((a, p) => a + p.value, 0) || 1;
  let off = 0;
  return (
    <svg viewBox="0 0 140 140" width={size} height={size} role="img" aria-label="Message types">
      <g transform="rotate(-90 70 70)">
        {parts.map((p) => { const len = (p.value / total) * c; const el = <circle key={p.label} cx="70" cy="70" r={r} fill="none" stroke={p.color} strokeWidth="20" strokeDasharray={`${Math.max(len - 2, 0)} ${c}`} strokeDashoffset={-off} />; off += len; return el; })}
      </g>
      {center && <><text x="70" y="68" textAnchor="middle" fontSize="19" fontWeight="800" fill="var(--ink)">{center[0]}</text><text x="70" y="85" textAnchor="middle" fontSize="10" fill="var(--mut)">{center[1]}</text></>}
    </svg>
  );
}

export function Ring({ pct = 0, size = 110, color = "#14b8a6" }) {
  const r = 44, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 110 110" width={size} height={size} role="img" aria-label={`${pct}% of goal`}>
      <circle cx="55" cy="55" r={r} fill="none" stroke="var(--line)" strokeWidth="11" />
      <circle cx="55" cy="55" r={r} fill="none" stroke={color} strokeWidth="11" strokeLinecap="round" strokeDasharray={`${(Math.min(pct, 100) / 100) * c} ${c}`} transform="rotate(-90 55 55)" />
      <text x="55" y="61" textAnchor="middle" fontSize="20" fontWeight="800" fill="var(--ink)">{pct}%</text>
    </svg>
  );
}

export function Bars({ data = [], labels = [], color = "#2563eb", h = 160 }) {
  const max = Math.max(...data, 1), W = 600, bw = W / data.length;
  return (
    <svg viewBox={`0 0 ${W} ${h + 20}`} width="100%" role="img" aria-label="Bar chart">
      {data.map((v, i) => <g key={i}><rect x={i * bw + 3} y={h - (v / max) * h} width={bw - 6} height={(v / max) * h} rx="4" fill={color} opacity={v === max ? 1 : 0.55} />{i % 3 === 0 && <text x={i * bw + bw / 2} y={h + 14} textAnchor="middle" fontSize="10" fill="var(--mut)">{labels[i] ?? i}</text>}</g>)}
    </svg>
  );
}
