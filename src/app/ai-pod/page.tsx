'use client';

// AI Pod page - Cyber-Minimalist Design
import { motion, AnimatePresence } from 'framer-motion';
import { MainLayout } from '@/components/layout';
import { FileUpload, UploadedFilesList, AIPodChat } from '@/components/ai-pod';
import { GlassCard } from '@/components/ui';
import { useAppStore } from '@/lib/store';
import { aiPodVariants } from '@/lib/motion-variants';

export default function AIPodPage() {
  const { aiPodActive } = useAppStore();
  
  return (
    <MainLayout title="AI Pod">
      <div className="flex h-[calc(100vh-64px)]">
        {/* Left panel - File management */}
        <motion.div
          className="w-80 shrink-0 border-r border-white/[0.06] p-4 overflow-y-auto bg-white/[0.01]"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h2 className="mb-4 text-lg font-semibold text-white">
            Document Upload
          </h2>
          
          <FileUpload />
          
          <div className="mt-6">
            <UploadedFilesList />
          </div>
          
          {/* Instructions */}
          {!aiPodActive && (
            <motion.div
              className="mt-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <GlassCard className="text-sm text-neutral-400">
                <h3 className="mb-2 font-medium text-white">How it works</h3>
                <ol className="list-inside list-decimal space-y-1">
                  <li>Upload your documents (PDF, DOCX, XLSX, TXT)</li>
                  <li>Wait for processing to complete</li>
                  <li>Ask questions about your documents</li>
                  <li>Get accurate answers based on your files</li>
                </ol>
              </GlassCard>
            </motion.div>
          )}
        </motion.div>
        
        {/* Right panel - Chat interface */}
        <AnimatePresence mode="wait">
          <motion.div
            key={aiPodActive ? 'active' : 'inactive'}
            className="flex-1"
            variants={aiPodVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <AIPodChat />
          </motion.div>
        </AnimatePresence>
      </div>
    </MainLayout>
  );
}
