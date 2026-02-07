'use client';

// File upload component for AI Pod
import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, File, X, FileText, FileSpreadsheet, Loader2, Check } from 'lucide-react';
import { GlassCard, Button } from '@/components/ui';
import { useAppStore } from '@/lib/store';
import { cn, formatFileSize, generateId } from '@/lib/utils';
import type { UploadedFile } from '@/lib/types';

interface FileUploadProps {
  onFileProcessed?: (file: UploadedFile) => void;
}

export function FileUpload({ onFileProcessed }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { addUploadedFile, setAIPodActive } = useAppStore();
  
  const getFileIcon = (fileName: string) => {
    if (fileName.endsWith('.pdf')) return FileText;
    if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) return FileSpreadsheet;
    return File;
  };
  
  const processFile = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/parse', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to process file');
      }
      
      const uploadedFile: UploadedFile = {
        id: generateId(),
        name: file.name,
        size: file.size,
        type: file.type,
        content: data.file.content,
        chunks: data.file.chunks,
        uploadedAt: new Date(),
      };
      
      addUploadedFile(uploadedFile);
      setAIPodActive(true);
      onFileProcessed?.(uploadedFile);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process file');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, []);
  
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);
  
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);
  
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, []);
  
  return (
    <div className="space-y-4">
      <motion.div
        className={cn(
          'relative rounded-xl border-2 border-dashed p-8 text-center transition-colors',
          isDragging 
            ? 'border-cyan-500 bg-cyan-500/10' 
            : 'border-white/20 hover:border-white/40',
          isProcessing && 'pointer-events-none opacity-60'
        )}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        whileHover={{ scale: 1.01 }}
        animate={isDragging ? { scale: 1.02 } : { scale: 1 }}
      >
        <input
          type="file"
          accept=".pdf,.docx,.doc,.xlsx,.xls,.txt"
          onChange={handleFileSelect}
          className="absolute inset-0 cursor-pointer opacity-0"
          disabled={isProcessing}
        />
        
        <div className="flex flex-col items-center gap-3">
          {isProcessing ? (
            <>
              <Loader2 className="h-10 w-10 animate-spin text-cyan-400" />
              <p className="text-slate-300">Processing file...</p>
            </>
          ) : (
            <>
              <motion.div
                className="rounded-full bg-white/5 p-4"
                animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
              >
                <Upload className="h-8 w-8 text-cyan-400" />
              </motion.div>
              <div>
                <p className="font-medium text-white">
                  Drop files here or click to upload
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  Supports PDF, DOCX, XLSX, and TXT files (max 10MB)
                </p>
              </div>
            </>
          )}
        </div>
      </motion.div>
      
      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-sm text-red-400"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Uploaded files list
export function UploadedFilesList() {
  const { uploadedFiles, removeUploadedFile, clearUploadedFiles } = useAppStore();
  
  const getFileIcon = (fileName: string) => {
    if (fileName.endsWith('.pdf')) return FileText;
    if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) return FileSpreadsheet;
    return File;
  };
  
  if (uploadedFiles.length === 0) return null;
  
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-slate-300">
          Uploaded Files ({uploadedFiles.length})
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={clearUploadedFiles}
          className="text-xs text-slate-400 hover:text-red-400"
        >
          Clear all
        </Button>
      </div>
      
      <div className="space-y-2">
        <AnimatePresence>
          {uploadedFiles.map((file) => {
            const FileIcon = getFileIcon(file.name);
            
            return (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                layout
              >
                <GlassCard
                  className="flex items-center gap-3"
                  padding="sm"
                >
                  <div className="rounded-lg bg-cyan-500/10 p-2">
                    <FileIcon className="h-4 w-4 text-cyan-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {file.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatFileSize(file.size)} • {file.chunks.length} chunks
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-400" />
                    <button
                      onClick={() => removeUploadedFile(file.id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-red-400"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
