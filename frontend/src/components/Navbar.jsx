'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
const NavItem = ({ href, children }) => {
  const p = usePathname();
  return <Link href={href} className={p === href ? 'active' : ''}>{children}</Link>;
};
export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="nav wrap">
      <Link href="/" className="logo" aria-label="nConnect home"><img src="/logo.png" alt="nConnect" /></Link>
      <nav>
        <NavItem href="/#events">Events</NavItem>
        <NavItem href="/about">About</NavItem>
        <NavItem href="/contact">Contact</NavItem>
        {user ? (<>
          <NavItem href={user.role === 'admin' ? '/admin' : '/dashboard'}>{user.role === 'admin' ? 'Admin' : 'My account'}</NavItem>
          <button className="linkbtn" onClick={logout}>Log out</button>
        </>) : <NavItem href="/login">Log in</NavItem>}
      </nav>
    </header>
  );
}
