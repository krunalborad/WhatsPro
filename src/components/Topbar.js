"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Search, Bell, Moon, Sun, ChevronDown } from "lucide-react";
import { api, useApi } from "@/lib/client";
import { Avatar } from "./ui";

export default function Topbar({ business }) {
  const [q, setQ] = useState(""), [items, setItems] = useState(null), [dark, setDark] = useState(false);
  const ref = useRef();
  const { data } = useApi("/api/unread", { interval: 4000 });
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ref.current?.focus(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => {
    if (q.length < 2) return setItems(null);
    const t = setTimeout(() => api(`/api/search?q=${encodeURIComponent(q)}`).then((d) => setItems(d.items)).catch(() => {}), 200);
    return () => clearTimeout(t);
  }, [q]);
  const toggle = () => { const t = dark ? "" : "dark"; document.documentElement.dataset.theme = t; try { localStorage.theme = t; } catch {} setDark(!dark); };
  return (
    <div className="top">
      <div className="search">
        <Search />
        <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => setTimeout(() => setItems(null), 150)} placeholder="Search customers, messages...  (⌘ + K)" aria-label="Search" />
        {items && (
          <div className="drop">
            {!items.length && <p>No customers found</p>}
            {items.map((c) => (
              <Link key={c.id} href={c.conversations[0] ? `/inbox?c=${c.conversations[0].id}` : "/contacts"} onClick={() => setQ("")}>
                <Avatar name={c.name} sm /><div><b>{c.name}</b><div className="mut">+{c.phone}</div></div>
              </Link>
            ))}
          </div>
        )}
      </div>
      <div className="sp" />
      <button className="iconbtn" onClick={toggle} aria-label="Toggle dark mode">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
      <Link href="/inbox" className="iconbtn" aria-label="Notifications"><Bell size={18} />{data?.unread > 0 && <span className="dot">{data.unread}</span>}</Link>
      <Link href="/settings" className="bizpill"><Avatar name={business} sm /><span>{business}</span><ChevronDown size={15} /></Link>
    </div>
  );
}
