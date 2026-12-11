"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, MessageSquare, Users, Zap, Send, BarChart3, FileText, Settings, MessageCircle, Rocket, ChevronDown } from "lucide-react";
import { useApi, api, initials } from "@/lib/client";

const NAV = [
  ["/dashboard", "Dashboard", LayoutDashboard], ["/inbox", "Inbox", MessageSquare], ["/contacts", "Contacts", Users], ["/automations", "Automations", Zap],
  ["/campaigns", "Campaigns", Send], ["/analytics", "Analytics", BarChart3], ["/templates", "Templates", FileText], ["/settings", "Settings", Settings],
];

export default function Sidebar({ user, plan }) {
  const path = usePathname(), router = useRouter();
  const { data } = useApi("/api/unread", { interval: 4000 });
  const logout = async () => { await api("/api/auth/logout", "POST"); router.push("/login"); };
  return (
    <aside className="side">
      <div className="logo"><i><MessageCircle size={22} fill="#fff" /></i><div><b>WhatsPro</b><small>Automate. Engage. Grow.</small></div></div>
      {NAV.map(([href, label, Icon]) => (
        <Link key={href} href={href} className={"nav" + (path.startsWith(href) ? " on" : "")}>
          <Icon /> {label}
          {href === "/inbox" && data?.unread > 0 && <span className="pill">{data.unread}</span>}
        </Link>
      ))}
      {plan !== "PRO" && (
        <div className="upsell">
          <Rocket color="#2563eb" /><b>Upgrade to Pro</b><small>Unlock advanced features &amp; higher limits.</small>
          <Link href="/settings" className="btn sm">View Plans</Link>
        </div>
      )}
      <div className="me">
        <div className="av sm" style={{ background: "#0f172a" }}>{initials(user.name)}</div>
        <div style={{ flex: 1 }}><b>{user.name}</b><small>{user.role}</small></div>
        <button onClick={logout} aria-label="Log out" title="Log out"><ChevronDown size={16} /></button>
      </div>
    </aside>
  );
}
