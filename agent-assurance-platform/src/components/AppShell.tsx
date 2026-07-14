"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const groups = [
  { label: "Operate", links: [["/", "Dashboard"], ["/decision-lab", "Decision lab"]] },
  { label: "Govern", links: [["/agents", "Agents"], ["/policies", "Policies"]] },
  { label: "Assure", links: [["/evaluations", "Evaluations"], ["/evidence", "Evidence ledger"]] },
] as const;

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return <div className="appShell">
    <aside className="sidebar">
      <Link href="/" className="brand"><span className="brandMark">A</span><span>AAP<strong>Agent assurance</strong></span></Link>
      <nav aria-label="Primary navigation">
        {groups.map((group) => <div className="navGroup" key={group.label}><p>{group.label}</p>{group.links.map(([href, label]) => <Link key={href} href={href} className={pathname === href || (href !== "/" && pathname.startsWith(href)) ? "active" : ""}><span>{label.slice(0, 1)}</span>{label}</Link>)}</div>)}
      </nav>
      <div className="localBadge"><i />LOCAL ASSURANCE NODE<small>Embedded PDP · unverified identities</small></div>
    </aside>
    <div className="mainArea"><header className="topbar"><div><span className="pulse" /> Runtime assurance online</div><div className="topMeta">FINANCIAL WELLBEING DEMO <b>LOCAL</b></div></header>{children}</div>
  </div>;
}

