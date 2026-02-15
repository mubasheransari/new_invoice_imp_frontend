'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Home (Search)' },
  { href: '/upload', label: 'File Uploading' },
  { href: '/add-house', label: 'Add New House' },
  { href: '/records', label: 'Records' },
  { href: '/generate-noc', label: 'Generate NOC' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sb">
      <div className="brand">
        <div className="logoDot" />
        <div>
          <div className="brandTitle">Invoice Suite</div>
          <div className="brandSub">Dues • Upload • NOC</div>
        </div>
      </div>

      <nav className="nav">
        {items.map((it) => {
          const active = pathname === it.href;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`navItem ${active ? 'active' : ''}`}
            >
              {it.label}
            </Link>
          );
        })}
      </nav>

      <div className="sbFoot">
        <div className="sbHint">Tip: Search by Plot No on Home.</div>
      </div>
    </aside>
  );
}
