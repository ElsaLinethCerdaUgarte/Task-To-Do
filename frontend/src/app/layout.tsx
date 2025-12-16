import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'To-Do App',
  description: 'A simple To-Do application built with Next.js and Koa',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}



