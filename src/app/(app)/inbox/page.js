"use client";
import { useState } from "react";
import { FlaskConical } from "lucide-react";
import ChatPanel from "@/components/ChatPanel";
import { Modal, Field, useToast } from "@/components/ui";
import { api } from "@/lib/client";

export default function Inbox() {
  const [open, setOpen] = useState(false), [f, setF] = useState({ name: "Demo Customer", phone: "919800000001", body: "What are your bridal packages?" });
  const [toast, say] = useToast();
  const go = async () => { await api("/api/simulate", "POST", f); setOpen(false); say("Message sent through queue → worker → auto-reply"); };
  return (
    <div className="page">
      <div className="pagehead">
        <div><h1>Inbox</h1><p className="mut">Every WhatsApp conversation in one place. Replying yourself pauses the bot for that chat.</p></div>
        <button className="btn ghost" onClick={() => setOpen(true)}><FlaskConical size={16} /> Simulate customer message</button>
      </div>
      <ChatPanel layout="split" />
      {open && (
        <Modal title="Simulate an incoming WhatsApp message" onClose={() => setOpen(false)}>
          <p className="mut" style={{ marginBottom: 12 }}>Runs the real pipeline (BullMQ → worker → automations/AI). Make sure the worker is running.</p>
          <Field label="Customer name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Phone (with country code)"><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
          <Field label="Message"><textarea value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field>
          <div className="row end"><button className="btn ghost" onClick={() => setOpen(false)}>Cancel</button><button className="btn" onClick={go}>Send message</button></div>
        </Modal>
      )}
      {toast}
    </div>
  );
}
