'use client';
import Link from 'next/link';
import useLoad from '../../hooks/useLoad';
import { getStats, getLogs } from '../../services/adminService';
import DataTable from '../../components/DataTable';
import { fmtDateTime } from '../../utils/format';

export default function AdminDashboard() {
  const [s] = useLoad(getStats, {});
  const [logs] = useLoad(getLogs);
  const cards = [
    ['Users', s.users],
    ['Events', s.events],
    ['Confirmed registrations', s.registrations],
    ['Checked in', s.attended],
    ['Feedback received', s.feedback],
    ['Revenue', `₹${s.revenue ?? 0}`],
  ];

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
        <div>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--red)', margin: '0 0 4px' }}>
            Admin Panel
          </p>
          <h2 style={{ margin: 0, fontSize: 'clamp(28px, 3.5vw, 38px)' }}>
            Dashboard Overview
          </h2>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link href="/admin/payments" className="btn ghost">Verify payments</Link>
          <Link href="/admin/attendance" className="btn">Check-in</Link>
        </div>
      </div>

      <div className="stats">
        {cards.map(([l, v]) => <div key={l}><b>{v ?? '–'}</b>{l}</div>)}
      </div>

      <h3 style={{ marginBottom: 8 }}>Recent admin activity</h3>
      <DataTable
        rows={logs.slice(0, 15)}
        empty="No activity yet."
        columns={[
          { label: 'Admin', render: l => l.adminId?.name },
          { label: 'Action', key: 'action' },
          { label: 'When', render: l => fmtDateTime(l.timestamp) },
        ]}
      />
    </>
  );
}
