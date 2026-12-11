import { getSession } from "@/lib/auth";
import Dashboard from "@/components/Dashboard";
export const metadata = { title: "Dashboard - WhatsPro" };
export default async function Page() { const s = await getSession(); return <Dashboard name={s.name.split(" ")[0]} />; }
