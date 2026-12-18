import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { TacticalRealityPanel } from "@/components/TacticalRealityPanel";
export const metadata: Metadata = { title: "Revisão tática e auditoria da meta +6% · só ações · ChartVision AI" };
export default function Page() { return <div className="min-h-screen bg-[#070b12] text-slate-100"><SiteNav active="carteiras" /><main className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><TacticalRealityPanel /></main></div>; }
