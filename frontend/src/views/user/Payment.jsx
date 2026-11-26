'use client';
import { useRouter, useParams } from 'next/navigation';
import useLoad from '../../hooks/useLoad';
import { myRegistrations } from '../../services/registrationService';
import { myPayments } from '../../services/paymentService';
import PaymentPanel from '../../components/PaymentPanel';
import DataTable from '../../components/DataTable';
import { fmtDateTime, inr } from '../../utils/format';
export default function Payment() {
  const { registrationId } = useParams(); const nav = useRouter().push;
  const [regs] = useLoad(myRegistrations); const [pays] = useLoad(myPayments);
  const reg = registrationId && regs.find(r => r._id === registrationId);
  if (registrationId) return reg
    ? (reg.status === 'confirmed' ? <p>This registration is already paid.</p> : <PaymentPanel registration={reg} onPaid={() => nav('/dashboard/registrations')} />)
    : <p className="muted">Loading…</p>;
  return (<><h2>Payments</h2><DataTable empty="No payments yet." rows={pays} columns={[
    { label: 'Event', render: p => p.event?.title }, { label: 'Amount', render: p => inr(p.amount) },
    { label: 'Status', render: p => <span className={`pill ${p.status}`}>{p.status}</span> }, { label: 'Payment ID', render: p => p.paymentId || '–' },
    { label: 'Date', render: p => fmtDateTime(p.createdAt) }]} /></>);
}
