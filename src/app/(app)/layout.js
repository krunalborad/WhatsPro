import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }) {
  const s = await getSession();
  if (!s) redirect("/login");
  const biz = await prisma.business.findUnique({ where: { id: s.bid } });
  if (!biz) redirect("/login");
  return (
    <div className="app">
      <Sidebar user={{ name: s.name, role: "Business Owner" }} plan={biz.plan} />
      <div className="main"><Topbar business={biz.name} />{children}</div>
    </div>
  );
}
