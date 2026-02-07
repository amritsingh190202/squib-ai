'use client';

// Documents page
import { MainLayout } from '@/components/layout';
import { DocumentGenerator } from '@/components/generators';

export default function DocumentsPage() {
  return (
    <MainLayout title="Documents">
      <DocumentGenerator />
    </MainLayout>
  );
}
