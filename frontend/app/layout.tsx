import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'FraudX — Think before you trust',description:'A digital safety companion for checking suspicious messages, links and payment requests.'};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>}
