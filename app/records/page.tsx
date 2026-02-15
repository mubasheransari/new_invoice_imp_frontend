'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

type ApiRow = {
  plotNo: string;
  ownerName: string;
  duesStatus?: string;
  totalDues: number;
  amountPaid: number;
  remaining: number;
  poNo?: string;
  poDate?: string | null;
};

const API_BASE =
  (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000').replace(/\/$/, '');

export default function RecordsPage() {
  const [rows, setRows] = useState<ApiRow[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/dues`);
        if (!res.ok) throw new Error(`API failed (${res.status})`);
        const data: ApiRow[] = await res.json();
        setRows(Array.isArray(data) ? data : []);
      } catch (e: any) {
        setErr(e?.message || 'Failed to load records');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => {
      const p = (r.plotNo || '').toLowerCase();
      const o = (r.ownerName || '').toLowerCase();
      return p.includes(s) || o.includes(s);
    });
  }, [q, rows]);

  return (
    <div className="wrap">
      <div className="pageHead">
        <div>
          <h1 className="h1">Records</h1>
          <p className="p">All saved data (Excel uploads + manual entries). Search by Plot No / Owner.</p>
        </div>
        <Link href="/" className="btn primary no-print">Back to Search</Link>
      </div>

      <div className="card">
        <div className="grid2">
          <div className="field">
            <label className="lbl">Search</label>
            <input
              className="inp"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Type Plot No or Owner..."
            />
          </div>
          <div className="actions">
            <button className="btn" onClick={() => window.location.reload()} disabled={loading}>
              Refresh
            </button>
          </div>

          {err && <div className="alert">{err}</div>}
          {loading && <div className="muted">Loading records...</div>}

          {!loading && (
            <div className="tableWrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Plot No</th>
                    <th>Owner</th>
                    <th className="r">Total</th>
                    <th className="r">Paid</th>
                    <th className="r">Remaining</th>
                    <th>Status</th>
                    <th className="r">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr key={r.plotNo}>
                      <td className="mono">{r.plotNo}</td>
                      <td>{r.ownerName || '—'}</td>
                      <td className="r">{money(r.totalDues)}</td>
                      <td className="r">{money(r.amountPaid)}</td>
                      <td className="r strong">{money(r.remaining)}</td>
                      <td>
                        <span className={`badge ${r.remaining > 0 ? 'warn' : 'ok'}`}>
                          {r.remaining > 0 ? 'Pending' : 'Cleared'}
                        </span>
                      </td>
                      <td className="r">
                        <Link className="btn small" href={`/?plot=${encodeURIComponent(r.plotNo)}`}>
                          Open
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={7} className="muted" style={{ padding: '14px' }}>
                        No records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function money(v: number) {
  const n = Number(v || 0);
  return n.toLocaleString('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 2 });
}
