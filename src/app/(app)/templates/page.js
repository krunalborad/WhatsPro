"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api, useApi } from "@/lib/client";
import { Modal, Field } from "@/components/ui";

export default function Templates() {
  const { data, reload } = useApi("/api/templates");
  const blank = { name: "", category: "MARKETING", body: "" };
  const [open, setOpen] = useState(false), [f, setF] = useState(blank);
  return (
    <div className="page">
      <div className="pagehead"><div><h1>Templates</h1><p className="mut">Reusable messages for broadcasts and quick replies.</p></div><button className="btn" onClick={() => setOpen(true)}><Plus size={16} /> New template</button></div>
      <div className="grid">
        {(data?.items || []).map((t) => (
          <div className="card" key={t.id}>
            <div className="head"><h3>{t.name}</h3><span className={"tag" + (t.category === "UTILITY" ? " g" : "")}>{t.category}</span></div>
            <p className="mut" style={{ minHeight: 60 }}>{t.body}</p>
            <div className="row end"><button className="btn ghost sm" aria-label="Delete" onClick={async () => { await api(`/api/templates/${t.id}`, "DELETE"); reload(); }}><Trash2 size={14} /></button></div>
          </div>
        ))}
      </div>
      {open && <Modal title="New template" onClose={() => setOpen(false)}>
        <Field label="Name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Category"><select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}><option>MARKETING</option><option>UTILITY</option></select></Field>
        <Field label="Message"><textarea value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} placeholder="Hi {{name}}! ..." /></Field>
        <div className="row end"><button className="btn ghost" onClick={() => setOpen(false)}>Cancel</button><button className="btn" disabled={!f.name || !f.body} onClick={async () => { await api("/api/templates", "POST", f); setOpen(false); setF(blank); reload(); }}>Save template</button></div>
      </Modal>}
    </div>
  );
}
