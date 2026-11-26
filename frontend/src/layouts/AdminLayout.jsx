'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
const links = [
  { to: '/admin', label: 'Dashboard', end: true }, { to: '/admin/events', label: 'Events' }, { to: '/admin/users', label: 'Users' },
  { to: '/admin/registrations', label: 'Registrations' }, { to: '/admin/payments', label: 'Payments' },
  { to: '/admin/attendance', label: 'Attendance' }, { to: '/admin/certificates', label: 'Certificates' }, { to: '/admin/feedback', label: 'Feedback' },
];
export default function AdminLayout({ children }) {
  const { user, loading } = useAuth(); const router = useRouter();
  const blocked = !user || user.role !== 'admin';
  useEffect(() => { if (!loading && blocked) router.replace('/admin/login'); }, [loading, blocked, router]);
  if (loading || blocked) return <p className="wrap pad">Loading…</p>;
  return (<><Navbar /><div className="wrap shell"><Sidebar title="Admin" links={links} /><main className="panel">{children}</main></div></>);
}
