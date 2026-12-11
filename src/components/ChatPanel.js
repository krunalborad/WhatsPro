"use client";
import { useEffect, useRef, useState } from "react";
import { Search, Phone, Video, MoreVertical, Paperclip, Smile, Send, Star, Sparkles, CheckCheck, CheckCircle2, Bot, UserRound } from "lucide-react";
import { api, useApi, ago, fmtTime } from "@/lib/client";
import { Avatar } from "./ui";

export default function ChatPanel({ layout = "stack", limit }) {
  const [tab, setTab] = useState("all"), [q, setQ] = useState(""), [sel, setSel] = useState(null), [find, setFind] = useState(false);
  const list = useApi(`/api/conversations?tab=${tab}&q=${encodeURIComponent(q)}`, { interval: 3000 });
  const items = (list.data?.items || []).slice(0, limit || 999);
  const n = list.data?.counts || {};
  useEffect(() => { const c = new URLSearchParams(location.search).get("c"); if (c) setSel(c); }, []);
  useEffect(() => { if (!sel && items[0]) setSel(items[0].id); }, [items.length, sel]);
  const Tab = ({ id, label, count }) => <button className={"tab" + (tab === id ? " on" : "")} onClick={() => setTab(id)}>{label}{count > 0 && <em>{count}</em>}</button>;
  return (
    <div className={"chatpanel " + layout}>
      <div className="card cl">
        <div className="tabs">
          <Tab id="all" label="All Chats" count={n.all} /><Tab id="unread" label="Unread" count={n.unread} /><Tab id="starred" label="Starred" />
          <span className="sp" /><button onClick={() => setFind(!find)} aria-label="Search chats"><Search size={16} /></button>
        </div>
        {find && <div className="field"><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" /></div>}
        <div className="list">
          {!items.length && <div className="empty">No conversations here yet.</div>}
          {items.map((c) => (
            <button key={c.id} className={"crow" + (c.id === sel ? " on" : "")} onClick={() => setSel(c.id)}>
              <Avatar name={c.contact.name} online={c.unread > 0} />
              <div><b>{c.contact.name}</b><span>{c.lastMessageText}</span></div>
              <div className="meta"><time>{ago(c.lastMessageAt)}</time>{c.unread > 0 && <i className="badge">{c.unread}</i>}</div>
            </button>
          ))}
        </div>
      </div>
      {sel ? <Chat id={sel} onChange={list.reload} key={sel} /> : <div className="card chat empty">Pick a conversation</div>}
    </div>
  );
}

function Chat({ id, onChange }) {
  const { data, reload } = useApi(`/api/conversations/${id}`, { interval: 2500 });
  const [text, setText] = useState(""), [busy, setBusy] = useState(false);
  const end = useRef();
  const count = data?.messages.length;
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [count]);
  if (!data) return <div className="card chat empty">Loading...</div>;
  const { conversation: c, messages } = data;
  const patch = async (p) => { await api(`/api/conversations/${id}`, "PATCH", p); reload(); onChange(); };
  const send = async () => {
    if (!text.trim()) return;
    const body = text; setText("");
    await api(`/api/conversations/${id}/messages`, "POST", { body });
    reload(); onChange();
  };
  const suggest = async () => { setBusy(true); try { setText((await api(`/api/conversations/${id}/suggest`, "POST")).suggestion); } finally { setBusy(false); } };
  return (
    <div className="card chat">
      <header>
        <Avatar name={c.contact.name} online sm />
        <div><b>{c.contact.name}</b><small>Online</small></div>
        <span className="sp" />
        {c.handover ? <span className="hand"><UserRound size={11} /> Human agent</span> : <span className="tag g"><Bot size={11} /> Bot active</span>}
        <div className="tools">
          <button aria-label="Star" onClick={() => patch({ starred: !c.starred })}><Star fill={c.starred ? "#f59e0b" : "none"} color={c.starred ? "#f59e0b" : undefined} /></button>
          <button aria-label="Call"><Phone /></button><button aria-label="Video"><Video /></button>
          <button aria-label={c.handover ? "Hand back to bot" : "Take over chat"} title={c.handover ? "Hand back to bot" : "Take over chat"} onClick={() => patch({ handover: !c.handover })}><MoreVertical /></button>
        </div>
      </header>
      <div className="msgs">
        {messages.map((m, i) => {
          const day = new Date(m.createdAt).toDateString(), show = i === 0 || day !== new Date(messages[i - 1].createdAt).toDateString();
          return (
            <div key={m.id} style={{ display: "contents" }}>
              {show && <span className="sep">{new Date(m.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>}
              {m.direction === "IN" ? (
                <div className="bub in">{m.body}<time>{fmtTime(m.createdAt)}</time></div>
              ) : m.automated ? (
                <div className="bub auto"><b><CheckCircle2 /> Auto-reply sent</b>{m.body}<time>{fmtTime(m.createdAt)} <CheckCheck color="#2563eb" /></time></div>
              ) : (
                <div className="bub out">{m.body}<time>{fmtTime(m.createdAt)} <CheckCheck color={m.status === "QUEUED" ? "#94a3b8" : "#2563eb"} /></time></div>
              )}
            </div>
          );
        })}
        <div ref={end} />
      </div>
      <div className="composer">
        <button className="circ g" aria-label="Attach"><Paperclip /></button>
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Type a message..." aria-label="Message" />
        <button className="circ g" onClick={suggest} disabled={busy} title="AI suggest a reply" aria-label="AI suggest a reply"><Sparkles /></button>
        <button className="circ g" aria-label="Emoji" onClick={() => setText(text + "😊")}><Smile /></button>
        <button className="circ" onClick={send} aria-label="Send"><Send /></button>
      </div>
    </div>
  );
}
