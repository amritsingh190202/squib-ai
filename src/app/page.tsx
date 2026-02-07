'use client';

/**
 * Home Page - Cyber-Minimalist Dashboard
 * Bento Grid layout with glassmorphism 2.0
 */

import { CyberDashboard } from '@/components/dashboard';
import { MainLayout } from '@/components/layout';

export default function HomePage() {
  return (
    <MainLayout>
      <CyberDashboard />
    </MainLayout>
  );
}
