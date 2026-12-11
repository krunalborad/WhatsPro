"use client";
import { useState } from "react";
import { Plus, Send, ShieldCheck } from "lucide-react";
import { api, useApi } from "@/lib/client";
import { Modal, Field, useToast } from "@/components/ui";

export default function Campaigns() {
  const { data, reload } = useApi("/api/campaigns", { interval: 2000 });
  const tpl = useApi("/api/templates");
  const blank = { name: "", body: "", tag: "" };
  const [open, setOpen] = useState(false), [f, setF] = useState(blank), [toast, say] = useToast();
  const color = { DRAFT: "o", QUEUED: "", SENDING: "", DONE: "g" };
  return (
    <div className="page">
      <div className="pagehead"><div><h1>Campaigns</h1><p className="mut"><ShieldCheck size={14} style={{ verticalAlign: -2 }} /> Broadcasts go only to contacts who opted in — {data?.eligible ?? "…"} eligible right now.</p></div>
        <button className="btn" onClick={() => setOpen(true)}><Plus size={16} /> New broadcast</button></div>
      <div className="card" style={{ padding: 6, overflowX: "auto" }}>
        <table><thead><tr><th>Campaign</th><th>Status</th><th style={{ width: 240 }}>Progress</th><th>Audience</th><th /></tr></thead><tbody>
          {(data?.items || []).map((c) => (
            <tr key={c.id}>
              <td><b>{c.name}</b><div className="mut" style={{ maxWidth: 320, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.body}</div></td>
              <td><span className={"tag " + color[c.status]}>{c.status}</span></td>
              <td>{c.total ? <><div className="bar" style={{ marginTop: 0 }}><i style={{ width: `${((c.sent + c.failed) / c.total) * 100}%` }} /></div><small className="mut">{c.sent} sent · {c.failed} failed / {c.total}</small></> : <span className="mut">—</span>}</td>
              <td>{c.tag ? <span className="tag">{c.tag}</span> : "All opted-in"}</td>
              <td><div className="row end">{c.status === "DRAFT" && <button className="btn sm" onClick={async () => { await api(`/api/campaigns/${c.id}/send`, "POST"); say("Queued — the worker is sending"); reload(); }}><Send size={13} /> Send</button>}
                <button className="btn ghost sm" onClick={async () => { await api(`/api/campaigns/${c.id}`, "DELETE"); reload(); }}>Delete</button></div></td>
            </tr>
          ))}
        </tbody></table>
        {!data?.items.length && <div className="empty">No campaigns yet.</div>}
      </div>
      {open && <Modal title="New broadcast" onClose={() => setOpen(false)}>
        <Field label="Campaign name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Start from a template"><select onChange={(e) => { const t = tpl.data?.items.find((x) => x.id === e.target.value); if (t) setF({ ...f, body: t.body, name: f.name || t.name }); }}><option value="">Choose…</option>{(tpl.data?.items || []).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
        <Field label="Message"><textarea value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field>
        <Field label="Only contacts tagged (optional)"><input value={f.tag} onChange={(e) => setF({ ...f, tag: e.target.value })} placeholder="vip" /></Field>
        <div className="row end"><button className="btn ghost" onClick={() => setOpen(false)}>Cancel</button><button className="btn" disabled={!f.name || !f.body} onClick={async () => { await api("/api/campaigns", "POST", f); setOpen(false); setF(blank); reload(); }}>Save draft</button></div>
      </Modal>}
      {toast}
    </div>
  );
}
