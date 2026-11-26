'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export default function Sidebar({ links, title }) {
  const p = usePathname();
  return (<aside className="side"><h3>{title}</h3>
    {links.map(l => <Link key={l.to} href={l.to} className={(l.end ? p === l.to : p.startsWith(l.to)) ? 'active' : ''}>{l.label}</Link>)}
  </aside>);
}
