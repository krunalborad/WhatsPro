"use client";
import { useEffect, useState } from "react";
import { api, useApi } from "@/lib/client";
import { Field, useToast } from "@/components/ui";

export default function Settings() {
  const { data, reload } = useApi("/api/settings");
  const [f, setF] = useState(null), [toast, say] = useToast();
  useEffect(() => { if (data && !f) setF({ ...data.settings, waAccessToken: "" }); }, [data, f]);
  if (!f) return <div className="empty">Loading...</div>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async () => { await api("/api/settings", "PATCH", f); say("Settings saved"); reload(); };
  const hook = typeof window !== "undefined" ? `${location.origin}/api/webhook/whatsapp` : "";
  return (
    <div className="page" style={{ maxWidth: 820 }}>
      <div className="pagehead"><div><h1>Settings</h1><p className="mut">Business profile, WhatsApp connection and the AI knowledge base.</p></div><button className="btn" onClick={save}>Save changes</button></div>
      <div className="stack">
        <section className="card"><div className="head"><h3>Business</h3></div>
          <Field label="Business name"><input value={f.name} onChange={set("name")} /></Field>
          <Field label="Monthly conversation goal"><input type="number" value={f.monthlyGoal} onChange={set("monthlyGoal")} /></Field></section>
        <section className="card"><div className="head"><h3>WhatsApp Cloud API</h3><span className={"tag " + (f.hasToken ? "g" : "o")}>{f.hasToken ? "Token saved" : "Demo mode"}</span></div>
          <Field label="Display number"><input value={f.waNumber} onChange={set("waNumber")} placeholder="+91 98765 43210" /></Field>
          <Field label="Phone number ID"><input value={f.waPhoneNumberId} onChange={set("waPhoneNumberId")} /></Field>
          <Field label="Permanent access token (leave blank to keep current)"><input type="password" value={f.waAccessToken} onChange={set("waAccessToken")} /></Field>
          <Field label="Webhook callback URL (paste in Meta developer console)"><input readOnly value={hook} onFocus={(e) => e.target.select()} /></Field>
          <p className="mut">Verify token: the value of <code>WHATSAPP_VERIFY_TOKEN</code> in your .env</p></section>
        <section className="card"><div className="head"><h3>AI knowledge base</h3></div>
          <p className="mut" style={{ marginBottom: 10 }}>The Gemini FAQ assistant answers <b>only</b> from this text: services, prices, hours, policies.</p>
          <Field label="Business info"><textarea style={{ minHeight: 200 }} value={f.knowledge} onChange={set("knowledge")} /></Field></section>
        <section className="card" id="plan"><div className="head"><h3>Plan</h3><span className="tag">{f.plan}</span></div>
          <p className="mut" style={{ marginBottom: 12 }}>Billing is not wired up (add Razorpay or Stripe). The button below just toggles the plan flag for demo purposes.</p>
          <button className="btn ghost" onClick={async () => { const plan = f.plan === "PRO" ? "FREE" : "PRO"; await api("/api/settings", "PATCH", { plan }); setF({ ...f, plan }); say("Plan updated. Reload to refresh the sidebar."); }}>{f.plan === "PRO" ? "Switch to Free" : "Upgrade to Pro"}</button></section>
      </div>
      {toast}
    </div>
  );
}
