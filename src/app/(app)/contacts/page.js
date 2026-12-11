"use client";
import { useState } from "react";
import { Plus, Trash2, MessageSquare } from "lucide-react";
import Link from "next/link";
import { api, useApi } from "@/lib/client";
import { Avatar, Toggle, Modal, Field, useToast } from "@/components/ui";

export default function Contacts() {
  const { data, reload } = useApi("/api/contacts");
  const [q, setQ] = useState(""), [open, setOpen] = useState(false), [f, setF] = useState({ name: "", phone: "", tags: "" }), [toast, say] = useToast();
  const items = (data?.items || []).filter((c) => (c.name + c.phone + c.tags.join(" ")).toLowerCase().includes(q.toLowerCase()));
  const add = async () => { try { await api("/api/contacts", "POST", f); setOpen(false); setF({ name: "", phone: "", tags: "" }); reload(); } catch (e) { say(e.message.includes("Unique") ? "That phone number already exists" : e.message); } };
  return (
    <div className="page">
      <div className="pagehead"><div><h1>Contacts</h1><p className="mut">{items.length} customers. Only contacts who opted in receive broadcasts.</p></div>
        <div className="row"><input className="sel" style={{ padding: 10, width: 220 }} placeholder="Search contacts" value={q} onChange={(e) => setQ(e.target.value)} /><button className="btn" onClick={() => setOpen(true)}><Plus size={16} /> Add contact</button></div></div>
      <div className="card" style={{ padding: 6, overflowX: "auto" }}>
        <table><thead><tr><th>Name</th><th>Phone</th><th>Tags</th><th>Opted in</th><th /></tr></thead><tbody>
          {items.map((c) => (
            <tr key={c.id}>
              <td><div className="row"><Avatar name={c.name} sm /><b>{c.name}</b></div></td><td>+{c.phone}</td>
              <td>{c.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</td>
              <td><Toggle on={c.optedIn} label="Opted in" onChange={async (v) => { await api(`/api/contacts/${c.id}`, "PATCH", { optedIn: v }); reload(); }} /></td>
              <td><div className="row end">{c.conversations[0] && <Link className="btn ghost sm" href={`/inbox?c=${c.conversations[0].id}`}><MessageSquare size={14} /></Link>}
                <button className="btn ghost sm" aria-label="Delete" onClick={async () => { if (confirm(`Delete ${c.name}?`)) { await api(`/api/contacts/${c.id}`, "DELETE"); reload(); } }}><Trash2 size={14} /></button></div></td>
            </tr>
          ))}
        </tbody></table>
        {!items.length && <div className="empty">No contacts found.</div>}
      </div>
      {open && <Modal title="Add contact" onClose={() => setOpen(false)}>
        <Field label="Name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="WhatsApp number (with country code)"><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="919876543210" /></Field>
        <Field label="Tags (comma separated)"><input value={f.tags} onChange={(e) => setF({ ...f, tags: e.target.value })} placeholder="vip, bridal" /></Field>
        <div className="row end"><button className="btn ghost" onClick={() => setOpen(false)}>Cancel</button><button className="btn" onClick={add} disabled={!f.name || !f.phone}>Save contact</button></div>
      </Modal>}
      {toast}
    </div>
  );
}
