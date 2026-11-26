import './globals.css';
import { AuthProvider } from '../context/AuthContext';
export const metadata = { title: 'nConnect by NammaQA', description: 'Industry connect and networking events by NammaQA.' };
export default function RootLayout({ children }) {
  return (<html lang="en"><head>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet" />
  </head><body><AuthProvider>{children}</AuthProvider></body></html>);
}
