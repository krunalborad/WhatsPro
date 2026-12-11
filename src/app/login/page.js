"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { api } from "@/lib/client";

export default function Login() {
  const [email, setEmail] = useState("rohan@styleaura.in"), [password, setPassword] = useState("demo1234"), [err, setErr] = useState(""), router = useRouter();
  const submit = async (e) => {
    e.preventDefault(); setErr("");
    try { await api("/api/auth/login", "POST", { email, password }); router.push("/dashboard"); router.refresh(); } catch (x) { setErr(x.message); }
  };
  return (
    <div className="login">
      <form className="card" onSubmit={submit}>
        <div className="logo"><i><MessageCircle size={22} fill="#fff" /></i><div><b>WhatsPro</b><small>Automate. Engage. Grow.</small></div></div>
        <h2 style={{ marginBottom: 14 }}>Log in to your workspace</h2>
        {err && <div className="err" role="alert">{err}</div>}
        <div className="field"><label>Email</label><input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required /></div>
        <div className="field"><label>Password</label><input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required /></div>
        <button className="btn" style={{ width: "100%" }}>Log in</button>
        <p className="mut" style={{ marginTop: 12, fontSize: 12 }}>Demo account is pre-filled. Run <code>npm run db:seed</code> if login fails.</p>
      </form>
    </div>
  );
}
