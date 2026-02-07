'use client';

// Home page with hero dashboard and sidebar navigation
import { HeroDashboard } from '@/components/dashboard';
import { CursorTracker } from '@/components/ui';
import { Sidebar } from '@/components/layout';

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#020617]">
      <CursorTracker />
      <Sidebar />
      <div className="ml-16">
        <HeroDashboard />
      </div>
    </main>
  );
}
