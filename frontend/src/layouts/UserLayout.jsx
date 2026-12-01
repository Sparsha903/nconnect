'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { myRegistrations } from '@/services/api';

const isDone = (ev) => Boolean(ev && (ev.status === 'completed' || (ev.date && new Date(ev.date) < new Date())));

export default function UserLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [hasCompleted, setHasCompleted] = useState(false);

  const blocked = !user || user.role === 'admin';
  useEffect(() => {
    if (!loading && !user) router.replace('/register');
    else if (!loading && user?.role === 'admin') router.replace('/admin');
  }, [loading, user, router]);

  useEffect(() => {
    if (user && user.role !== 'admin') {
      myRegistrations()
        .then((regs) => setHasCompleted(regs.some(r => r.status === 'confirmed' && isDone(r.event))))
        .catch(() => {});
    }
  }, [user]);

  if (loading || blocked) return <p className="wrap pad">Loading…</p>;

  const links = [
    { to: '/dashboard', label: 'Dashboard', end: true },
    { to: '/dashboard/registrations', label: 'My registrations' },
    { to: '/dashboard/passes', label: 'Event Pass' },
    { to: '/dashboard/payments', label: 'Payments' },
    ...(hasCompleted ? [
      { to: '/dashboard/certificates', label: 'Certificates' },
      { to: '/dashboard/feedback', label: 'Feedback' },
    ] : []),
    { to: '/dashboard/profile', label: 'Profile' },
  ];

  return (<><Navbar /><div className="wrap shell"><Sidebar title="My account" links={links} /><main className="panel">{children}</main></div></>);
}
