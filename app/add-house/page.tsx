'use client';

import { useState } from 'react';

const API_BASE =
  (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000').replace(/\/$/, '');

export default function AddHousePage() {
  const [plotNo, setPlotNo] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [contact, setContact] = useState('');
  const [address, setAddress] = useState('');
  const [totalDues, setTotalDues] = useState('');
  const [amountPaid, setAmountPaid] = useState('');
  const [duesStatus, setDuesStatus] = useState('');
  const [poNo, setPoNo] = useState('');
  const [poDate, setPoDate] = useState('');

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const onSave = async () => {
    setMsg(null);
    setErr(null);

    const p = plotNo.trim();
    if (!p) return setErr('Plot No. is required');

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/dues`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plotNo: p,
          ownerName,
          contact,
          address,
          totalDues,
          amountPaid,
          duesStatus,
          poNo,
          poDate: poDate ? new Date(poDate).toISOString() : null,
        }),
      });

      const j = await res.json();
      if (!res.ok) throw new Error(j?.message || 'Save failed');

      setMsg(`Saved. Inserted: ${j.inserted} Updated: ${j.updated} Total: ${j.total}`);
    } catch (e: any) {
      setErr(e?.message || 'Save failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wrap">
      <div className="card">
        <div className="head">
          <h1>Add / Update House</h1>
          <p>Plot No is unique. If you save same Plot No again, old data will be replaced.</p>
        </div>

        <div className="grid">
          <label>
            <span>Plot No. *</span>
            <input value={plotNo} onChange={(e) => setPlotNo(e.target.value)} placeholder="e.g. A-123" />
          </label>

          <label>
            <span>Owner Name</span>
            <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Owner name" />
          </label>

          <label>
            <span>Contact</span>
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="03xx..." />
          </label>

          <label className="span2">
            <span>Address</span>
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full address" />
          </label>

          <label>
            <span>Total Dues</span>
            <input value={totalDues} onChange={(e) => setTotalDues(e.target.value)} placeholder="0" />
          </label>

          <label>
            <span>Amount Paid</span>
            <input value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} placeholder="0" />
          </label>

          <label>
            <span>Dues Status</span>
            <input value={duesStatus} onChange={(e) => setDuesStatus(e.target.value)} placeholder="Paid/Unpaid" />
          </label>

          <label>
            <span>P/O No</span>
            <input value={poNo} onChange={(e) => setPoNo(e.target.value)} placeholder="PO number" />
          </label>

          <label>
            <span>PO Date</span>
            <input type="date" value={poDate} onChange={(e) => setPoDate(e.target.value)} />
          </label>
        </div>

        {err && <div className="err">{err}</div>}
        {msg && <div className="ok">{msg}</div>}

        <div className="actions">
          <button className="btn" onClick={onSave} disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>    </div>
  );
}
