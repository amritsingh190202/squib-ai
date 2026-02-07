'use client';

// Document generator component with database persistence
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Loader2, Sparkles, Copy, Check, Download, BookOpen, FileCheck, List } from 'lucide-react';
import { GlassCard, Button, Input } from '@/components/ui';
import { cn } from '@/lib/utils';
import { slideUpVariants, staggerContainerVariants, staggerItemVariants } from '@/lib/motion-variants';
import { useGenerations } from '@/lib/db-hooks';

type DocumentType = 'report' | 'notes' | 'summary' | 'outline';
type DocumentLength = 'short' | 'medium' | 'long';

interface GeneratedDocument {
  type: DocumentType;
  topic: string;
  length: DocumentLength;
  content: string;
  createdAt: string;
}

const documentTypes = [
  { id: 'report' as DocumentType, label: 'Report', icon: FileText, description: 'Formal structured document' },
  { id: 'notes' as DocumentType, label: 'Notes', icon: BookOpen, description: 'Study notes & takeaways' },
  { id: 'summary' as DocumentType, label: 'Summary', icon: FileCheck, description: 'Concise overview' },
  { id: 'outline' as DocumentType, label: 'Outline', icon: List, description: 'Detailed structure' },
];

const lengthOptions: { id: DocumentLength; label: string; description: string }[] = [
  { id: 'short', label: 'Short', description: '300-500 words' },
  { id: 'medium', label: 'Medium', description: '700-1000 words' },
  { id: 'long', label: 'Long', description: '1500-2000 words' },
];

export function DocumentGenerator() {
  const [topic, setTopic] = useState('');
  const [docType, setDocType] = useState<DocumentType>('report');
  const [length, setLength] = useState<DocumentLength>('medium');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDoc, setGeneratedDoc] = useState<GeneratedDocument | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Database hook
  const { createGeneration } = useGenerations('document');
  
  const handleGenerate = async () => {
    if (!topic.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    setGeneratedDoc(null);
    
    try {
      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: docType, topic, length }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate document');
      }
      
      setGeneratedDoc(data.document);
      
      // Save to database
      try {
        await createGeneration(
          'document',
          `${docType}: ${topic} (${length})`,
          data.document.content,
          `${docType.charAt(0).toUpperCase() + docType.slice(1)}: ${topic}`
        );
      } catch (dbError) {
        console.warn('Failed to save document to database:', dbError);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGenerating(false);
    }
  };
  
  const copyToClipboard = async () => {
    if (!generatedDoc) return;
    await navigator.clipboard.writeText(generatedDoc.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const downloadAsMarkdown = () => {
    if (!generatedDoc) return;
    const blob = new Blob([generatedDoc.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `${generatedDoc.topic.replace(/\s+/g, '_')}_${generatedDoc.type}.md`;
    window.document.body.appendChild(a);
    a.click();
    window.document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Header */}
      <motion.div
        className="text-center"
        variants={slideUpVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600">
          <FileText className="h-7 w-7 text-white" />
        </div>
        <h1 className="mb-2 text-3xl font-bold text-white">
          Document Generator
        </h1>
        <p className="text-slate-400">
          Create reports, notes, summaries, and outlines with AI
        </p>
      </motion.div>
      
      {/* Input form */}
      <motion.div
        variants={slideUpVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.1 }}
      >
        <GlassCard className="space-y-6" glowOnHover glowColor="cyan">
          <Input
            label="Document Topic"
            placeholder="e.g., Climate Change Impacts on Agriculture"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
          
          {/* Document type selector */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Document Type
            </label>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {documentTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <motion.button
                    key={type.id}
                    onClick={() => setDocType(type.id)}
                    className={cn(
                      'rounded-lg border p-3 text-left transition-all',
                      docType === type.id
                        ? 'border-cyan-500 bg-cyan-500/10'
                        : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                    )}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Icon className={cn(
                      'mb-2 h-5 w-5',
                      docType === type.id ? 'text-cyan-400' : 'text-slate-400'
                    )} />
                    <div className={cn(
                      'font-medium',
                      docType === type.id ? 'text-white' : 'text-slate-300'
                    )}>
                      {type.label}
                    </div>
                    <div className="text-xs text-slate-500">
                      {type.description}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
          
          {/* Length selector */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Document Length
            </label>
            <div className="flex gap-3">
              {lengthOptions.map((option) => (
                <motion.button
                  key={option.id}
                  onClick={() => setLength(option.id)}
                  className={cn(
                    'flex-1 rounded-lg border p-3 text-center transition-all',
                    length === option.id
                      ? 'border-cyan-500 bg-cyan-500/10'
                      : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                  )}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className={cn(
                    'font-medium',
                    length === option.id ? 'text-white' : 'text-slate-300'
                  )}>
                    {option.label}
                  </div>
                  <div className="text-xs text-slate-500">
                    {option.description}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
          
          <Button
            onClick={handleGenerate}
            disabled={!topic.trim() || isGenerating}
            className="w-full"
            glow
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                Generate Document
              </>
            )}
          </Button>
        </GlassCard>
      </motion.div>
      
      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="rounded-lg bg-red-500/10 border border-red-500/30 p-4 text-red-400"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Generated document */}
      <AnimatePresence>
        {generatedDoc && (
          <motion.div
            variants={staggerContainerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={staggerItemVariants}>
              <GlassCard className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-white">
                      {generatedDoc.topic}
                    </h2>
                    <p className="text-sm text-slate-400">
                      {documentTypes.find(t => t.id === generatedDoc.type)?.label} • {lengthOptions.find(l => l.id === generatedDoc.length)?.label}
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={copyToClipboard}
                    >
                      {copied ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      {copied ? 'Copied!' : 'Copy'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={downloadAsMarkdown}
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </Button>
                  </div>
                </div>
                
                <div className="rounded-lg bg-slate-950/50 p-4 overflow-auto max-h-[500px]">
                  <div className="prose prose-invert prose-sm max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-slate-300 font-sans">
                      {generatedDoc.content}
                    </pre>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
