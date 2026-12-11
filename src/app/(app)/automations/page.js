"use client";
import { useState } from "react";
import { Plus, Trash2, Zap, Hand } from "lucide-react";
import { api, useApi } from "@/lib/client";
import { Toggle, Modal, Field } from "@/components/ui";

export default function Automations() {
  const { data, reload } = useApi("/api/automations");
  const blank = { name: "", trigger: "KEYWORD", keywords: "", reply: "" };
  const [open, setOpen] = useState(false), [f, setF] = useState(blank);
  const save = async () => { await api("/api/automations", "POST", f); setOpen(false); setF(blank); reload(); };
  return (
    <div className="page">
      <div className="pagehead"><div><h1>Automations</h1><p className="mut">Rules run first. If nothing matches, the AI FAQ assistant answers from your knowledge base (Settings).</p></div>
        <button className="btn" onClick={() => setOpen(true)}><Plus size={16} /> New automation</button></div>
      <div className="grid">
        {(data?.items || []).map((a) => (
          <div className="card" key={a.id}>
            <div className="head"><h3>{a.trigger === "KEYWORD" ? <Zap /> : <Hand />}{a.name}</h3><Toggle on={a.active} label="Active" onChange={async (v) => { await api(`/api/automations/${a.id}`, "PATCH", { active: v }); reload(); }} /></div>
            <p>{a.trigger === "KEYWORD" ? a.keywords.map((k) => <span className="tag" key={k}>{k}</span>) : <span className="tag o">First message</span>}</p>
            <p className="mut" style={{ margin: "10px 0" }}>{a.reply}</p>
            <div className="row"><span className="tag g">{a.hits} replies sent</span><span className="sp" /><button className="btn ghost sm" aria-label="Delete" onClick={async () => { await api(`/api/automations/${a.id}`, "DELETE"); reload(); }}><Trash2 size={14} /></button></div>
          </div>
        ))}
      </div>
      {open && <Modal title="New automation" onClose={() => setOpen(false)}>
        <Field label="Name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Trigger"><select value={f.trigger} onChange={(e) => setF({ ...f, trigger: e.target.value })}><option value="KEYWORD">Message contains keyword</option><option value="FIRST_MESSAGE">Customer&apos;s first message</option></select></Field>
        {f.trigger === "KEYWORD" && <Field label="Keywords (comma separated)"><input value={f.keywords} onChange={(e) => setF({ ...f, keywords: e.target.value })} placeholder="price, cost, rate" /></Field>}
        <Field label="Reply (use {{name}} for the customer's first name)"><textarea value={f.reply} onChange={(e) => setF({ ...f, reply: e.target.value })} /></Field>
        <div className="row end"><button className="btn ghost" onClick={() => setOpen(false)}>Cancel</button><button className="btn" disabled={!f.name || !f.reply} onClick={save}>Create automation</button></div>
      </Modal>}
    </div>
  );
}
