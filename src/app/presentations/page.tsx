'use client';

// Presentations page
import { MainLayout } from '@/components/layout';
import { PresentationGenerator } from '@/components/generators';

export default function PresentationsPage() {
  return (
    <MainLayout title="Presentations">
      <PresentationGenerator />
    </MainLayout>
  );
}
