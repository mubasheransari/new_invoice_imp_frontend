'use client';

import { useMemo, useState } from 'react';

type NocData = {
  plotNo: string;
  ownerName: string;
  address?: string;
  contact?: string;
  totalDues: number;
  amountPaid: number;
  remaining: number;
  canIssue: boolean;
  issuedAt: string;
};

const API_BASE =
  (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000').replace(/\/$/, '');

export default function GenerateNocPage() {
  const [plot, setPlot] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [data, setData] = useState<NocData | null>(null);

  const fetchNoc = async () => {
    const q = plot.trim();
    if (!q) return setErr('Plot No. is required');
    setErr(null);
    setLoading(true);
    setData(null);

    try {
      const res = await fetch(`${API_BASE}/api/noc?plot=${encodeURIComponent(q)}`);
      const j = await res.json();
      if (!res.ok) throw new Error(j?.message || 'Failed');
      setData(j);
    } catch (e: any) {
      setErr(e?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const canPrint = useMemo(() => !!data, [data]);

  const printDoc = () => {
    if (typeof window !== 'undefined') window.print();
  };

  return (
    <div className="wrap">
      <div className="card no-print">
        <h1>Generate NOC</h1>
        <p>Search Plot No. and generate NOC. NOC should be issued only if Remaining = 0.</p>

        <div className="row">
          <input
            value={plot}
            onChange={(e) => setPlot(e.target.value)}
            placeholder="Enter Plot No. e.g. A-123"
          />
          <button onClick={fetchNoc} disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
          <button onClick={printDoc} disabled={!canPrint}>
            Print / Save PDF
          </button>
        </div>

        {err && <div className="err">{err}</div>}
      </div>

      {data && (
        <div className="doc">
          <header className="doc-head">
            <div>
              <h2>LUCKNOW CO-OPERATIVE HOUSING SOCIETY</h2>
              <p>No Objection Certificate (NOC)</p>
            </div>
            <div className={`badge ${data.canIssue ? 'ok' : 'bad'}`}>
              {data.canIssue ? 'CLEARED' : 'PENDING'}
            </div>
          </header>

          <div className="meta">
            <div><span>NOC Date</span><b>{new Date(data.issuedAt).toLocaleDateString()}</b></div>
            <div><span>Plot No.</span><b>{data.plotNo}</b></div>
            <div><span>Owner</span><b>{data.ownerName || '-'}</b></div>
          </div>

          <div className="body">
            <p>
              This is to certify that <b>{data.ownerName || 'the owner'}</b>, owner of plot/house
              <b> {data.plotNo}</b>, has the following dues status:
            </p>

            <table>
              <tbody>
                <tr><td>Total Dues</td><td>{data.totalDues}</td></tr>
                <tr><td>Paid Amount</td><td>{data.amountPaid}</td></tr>
                <tr><td>Remaining</td><td><b>{data.remaining}</b></td></tr>
              </tbody>
            </table>

            {!data.canIssue && (
              <div className="warn">
                NOC cannot be issued because remaining amount is not zero.
              </div>
            )}

            {data.canIssue && (
              <p style={{ marginTop: 14 }}>
                The society has <b>No Objection</b> regarding this plot/house and confirms that all dues
                are cleared as of this date.
              </p>
            )}
          </div>

          <footer className="sign">
            <div className="box">
              <div className="line" />
              <span>Office Secretary</span>
            </div>
            <div className="box">
              <div className="line" />
              <span>Stamp</span>
            </div>
          </footer>
        </div>
      )}    </div>
  );
}
