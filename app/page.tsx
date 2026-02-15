'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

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

type InvoiceForm = {
  name: string;
  address: string;
  contact: string;
  plotNo: string;
  billMonth: string;

  totalDues: number;
  amountPaid: number;
  remainingAmount: number;

  poNo?: string;
  poDate?: string | null;
  duesStatus?: string;
};

const API_BASE =
  (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000').replace(/\/$/, '');

function monthLabel(d = new Date()) {
  return d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
}

export default function HomePage() {
  const router = useRouter();
  const sp = useSearchParams();
  const initialPlot = sp.get('plot') || '';

  const [plotNoQuery, setPlotNoQuery] = useState(initialPlot);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Suggestions (typeahead)
  const [allRows, setAllRows] = useState<ApiRow[]>([]);
  const [sugOpen, setSugOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);

  const [form, setForm] = useState<InvoiceForm>({
    name: '',
    address: '',
    contact: '',
    plotNo: '',
    billMonth: monthLabel(),
    totalDues: 0,
    amountPaid: 0,
    remainingAmount: 0,
  });

  const [hasResult, setHasResult] = useState(false);

  // Load all records once for suggestions + quick search
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/dues`);
        if (!res.ok) return;
        const rows: ApiRow[] = await res.json();
        setAllRows(Array.isArray(rows) ? rows : []);
      } catch {
        // ignore
      }
    })();
  }, []);

  // Close suggestions on outside click
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current) return;
      if (!boxRef.current.contains(e.target as any)) setSugOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const suggestions = useMemo(() => {
    const q = plotNoQuery.trim().toLowerCase();
    if (!q) return [];
    const hits = allRows
      .filter((r) => (r.plotNo || '').toLowerCase().includes(q))
      .slice(0, 10);
    return hits;
  }, [plotNoQuery, allRows]);

  const doSearch = async (plotOverride?: string) => {
    const q = (plotOverride ?? plotNoQuery).trim();
    if (!q) {
      setErr('Please enter Plot No.');
      setHasResult(false);
      return;
    }

    setLoading(true);
    setErr(null);

    try {
      const res = await fetch(`${API_BASE}/api/dues?plot=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error(`API failed (${res.status})`);

      const rows: ApiRow[] = await res.json();
      if (!rows?.length) {
        setHasResult(false);
        setErr('No record found for this Plot No.');
        return;
      }

      // Prefer exact match
      const exact = rows.find((r) => (r.plotNo || '').toLowerCase() === q.toLowerCase());
      const row = exact || rows[0];

      setForm((prev) => ({
        ...prev,
        name: row.ownerName || '',
        plotNo: row.plotNo || q,
        billMonth: prev.billMonth || monthLabel(),
        totalDues: Number(row.totalDues || 0),
        amountPaid: Number(row.amountPaid || 0),
        remainingAmount: Number(row.remaining || Math.max((row.totalDues || 0) - (row.amountPaid || 0), 0)),
        poNo: row.poNo,
        poDate: row.poDate,
        duesStatus: row.duesStatus,
      }));

      setHasResult(true);
      setSugOpen(false);

      // Keep URL in sync for share/bookmark
      router.replace(`/?plot=${encodeURIComponent(q)}`);
    } catch (e: any) {
      setHasResult(false);
      setErr(e?.message || 'Search failed.');
    } finally {
      setLoading(false);
    }
  };

  // Auto search if plot passed in URL
  useEffect(() => {
    if (initialPlot) doSearch(initialPlot);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const printInvoice = () => {
    if (typeof window !== 'undefined') window.print();
  };

  return (
    <div className="wrap">
      <div className="pageHead">
        <div>
          <h1 className="h1">Search by Plot No</h1>
          <p className="p">
            Start typing to see suggestions. Select a Plot No to fetch dues & calculate remaining amount.
          </p>
        </div>
        {hasResult && (
          <button className="btn primary no-print" onClick={printInvoice}>
            Print / Save PDF
          </button>
        )}
      </div>

      <div className="card">
        <div className="grid2" ref={boxRef}>
          <div className="field">
            <label className="lbl">Plot No</label>
            <input
              className="inp"
              value={plotNoQuery}
              onChange={(e) => {
                setPlotNoQuery(e.target.value);
                setSugOpen(true);
              }}
              onFocus={() => setSugOpen(true)}
              placeholder="e.g. A-123"
            />

            {sugOpen && suggestions.length > 0 && (
              <div className="sug">
                {suggestions.map((s) => (
                  <button
                    key={s.plotNo}
                    type="button"
                    className="sugItem"
                    onClick={() => {
                      setPlotNoQuery(s.plotNo);
                      doSearch(s.plotNo);
                    }}
                  >
                    <span className="sugKey">{s.plotNo}</span>
                    <span className="sugMeta">{s.ownerName || '—'}</span>
                    <span className={`badge ${s.remaining > 0 ? 'warn' : 'ok'}`}>
                      {s.remaining > 0 ? 'Pending' : 'Cleared'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="field">
            <label className="lbl">Billing Month</label>
            <input
              className="inp"
              value={form.billMonth}
              onChange={(e) => setForm((p) => ({ ...p, billMonth: e.target.value }))}
              placeholder="Sep 2026"
            />
          </div>

          <div className="field">
            <label className="lbl">Contact (optional)</label>
            <input
              className="inp"
              value={form.contact}
              onChange={(e) => setForm((p) => ({ ...p, contact: e.target.value }))}
              placeholder="03xx..."
            />
          </div>

          <div className="field">
            <label className="lbl">Address (optional)</label>
            <input
              className="inp"
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="Address..."
            />
          </div>

          <div className="actions">
            <button className="btn primary" onClick={() => doSearch()} disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
            <button
              className="btn ghost"
              onClick={() => {
                setPlotNoQuery('');
                setErr(null);
                setHasResult(false);
                setForm({
                  name: '',
                  address: '',
                  contact: '',
                  plotNo: '',
                  billMonth: monthLabel(),
                  totalDues: 0,
                  amountPaid: 0,
                  remainingAmount: 0,
                });
                router.replace('/');
              }}
              disabled={loading}
            >
              Clear
            </button>
            <button className="btn" onClick={() => router.push('/records')}>
              View Records
            </button>
          </div>

          {err && <div className="alert">{err}</div>}
        </div>
      </div>

      {hasResult && (
        <div className="card printArea">
          <div className="invoiceTop">
            <div>
              <div className="invTitle">LUCKNOW CO-OPERATIVE HOUSING SOCIETY</div>
              <div className="invSub">Security and conservatory services</div>
            </div>

            <div className="invPills">
              <span className="pill">Plot: {form.plotNo}</span>
              <span className={`pill ${form.remainingAmount > 0 ? 'warn' : 'ok'}`}>
                {form.remainingAmount > 0 ? 'Pending' : 'Cleared'}
              </span>
            </div>
          </div>

          <div className="invGrid">
            <div className="kv">
              <div className="k">Resident Name</div>
              <div className="v">{form.name || '—'}</div>
            </div>
            <div className="kv">
              <div className="k">Billing Month</div>
              <div className="v">{form.billMonth}</div>
            </div>
            <div className="kv">
              <div className="k">Contact</div>
              <div className="v">{form.contact || '—'}</div>
            </div>
            <div className="kv">
              <div className="k">Address</div>
              <div className="v">{form.address || '—'}</div>
            </div>

            <div className="kv">
              <div className="k">PO No</div>
              <div className="v">{form.poNo || '—'}</div>
            </div>
            <div className="kv">
              <div className="k">PO Date</div>
              <div className="v">{form.poDate || '—'}</div>
            </div>
          </div>

          <div className="tableWrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Particulars</th>
                  <th className="r">Amount (PKR)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Total Dues</td>
                  <td className="r">{money(form.totalDues)}</td>
                </tr>
                <tr>
                  <td>Paid Amount</td>
                  <td className="r">{money(form.amountPaid)}</td>
                </tr>
                <tr className="strong">
                  <td>Remaining Amount</td>
                  <td className="r">{money(form.remainingAmount)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="note">
            Please make sure to pay the charges before the 10th of each month.
          </div>
        </div>
      )}
    </div>
  );
}

function money(v: number) {
  const n = Number(v || 0);
  return n.toLocaleString('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 2 });
}
