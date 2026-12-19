import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DietAI — Personalised Diet Planner',
  description: 'Science-grounded, AI-personalised diet plans for your fitness goals',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0D0D0F] text-gray-100 antialiased">
        {children}
      </body>
    </html>
  );
}
