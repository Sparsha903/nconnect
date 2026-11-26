'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
const links = [
  { to: '/dashboard', label: 'Dashboard', end: true }, { to: '/dashboard/registrations', label: 'My registrations' },
  { to: '/dashboard/passes', label: 'Event Pass' },
  { to: '/dashboard/payments', label: 'Payments' }, { to: '/dashboard/certificates', label: 'Certificates' },
  { to: '/dashboard/feedback', label: 'Feedback' }, { to: '/dashboard/profile', label: 'Profile' },
];
export default function UserLayout({ children }) {
  const { user, loading } = useAuth(); const router = useRouter();
  const blocked = !user;
  useEffect(() => { if (!loading && blocked) router.replace('/login'); }, [loading, blocked, router]);
  if (loading || blocked) return <p className="wrap pad">Loading…</p>;
  return (<><Navbar /><div className="wrap shell"><Sidebar title="My account" links={links} /><main className="panel">{children}</main></div></>);
}
