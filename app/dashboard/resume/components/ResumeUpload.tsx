'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  FileText,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { ResumeData } from '@/lib/types';
import SampleResumeSelector from './SampleResumeSelector';

interface ResumeUploadProps {
  onComplete: () => void;
}

export default function ResumeUpload({ onComplete }: ResumeUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'parsing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null);
  const { setResumeData, setProgress } = useResumeStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(file.type)) {
      setUploadStatus('error');
      setErrorMessage('Invalid file type. Please upload PDF, DOCX, or TXT');
      return;
    }

    if (file.size > maxSize) {
      setUploadStatus('error');
      setErrorMessage('File too large. Maximum size is 10MB');
      return;
    }

    setFileInfo({ name: file.name, size: file.size });
    await uploadAndParse(file);
  }, []);

  const uploadAndParse = async (file: File) => {
    setIsUploading(true);
    setUploadStatus('uploading');
    setErrorMessage(null);
    setProgress(0);

    let currentProgress = 0;
    const progressInterval = setInterval(() => {
      currentProgress = Math.min(currentProgress + 15, 80);
      setProgress(currentProgress);
    }, 200);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', file);

      // Upload file to API
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'x-guest-mode': 'true',
        },
        body: formData,
      });

      const uploadResult = await uploadResponse.json();

      if (!uploadResponse.ok || !uploadResult.success) {
        throw new Error(uploadResult.error || 'Failed to upload file');
      }

      clearInterval(progressInterval);
      setProgress(90);
      setUploadStatus('parsing');

      // Now parse the extracted text OR use base64 fallback
      const { extractedText, base64, mimeType } = uploadResult.data;

      const payload: any = {};

      if (extractedText && extractedText.trim().length > 50) {
        payload.text = extractedText;
      } else if (base64) {
        console.log("Using PDF/Vision parsing...");
        payload.base64 = base64;
        payload.mimeType = mimeType;
      } else {
        throw new Error('Could not read file content.');
      }

      const parseResponse = await fetch('/api/resume', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-guest-mode': 'true'
        },
        body: JSON.stringify(payload),
      });

      const parseResult = await parseResponse.json();

      if (!parseResponse.ok || !parseResult.success) {
        throw new Error(parseResult.error || 'Failed to parse resume');
      }

      setProgress(100);
      setResumeData(parseResult.data);
      setUploadStatus('success');

      setTimeout(() => {
        onComplete();
      }, 1500);
    } catch (error) {
      clearInterval(progressInterval);
      setUploadStatus('error');
      const message = error instanceof Error ? error.message : 'Failed to process resume';
      setErrorMessage(message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const resetUpload = () => {
    setUploadStatus('idle');
    setErrorMessage(null);
    setFileInfo(null);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Get progress value based on status
  const getProgressValue = () => {
    switch (uploadStatus) {
      case 'uploading':
        return 30;
      case 'parsing':
        return 90;
      case 'success':
        return 100;
      default:
        return 0;
    }
  };

  return (
    <div className="space-y-4">
      <AnimatePresence mode="wait">
        {uploadStatus === 'success' ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass-card p-8 text-center"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Resume Parsed Successfully!</h3>
            <p className="text-gray-400">Your data is ready for review.</p>
          </motion.div>
        ) : uploadStatus === 'error' ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass-card p-8 text-center"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Processing Failed</h3>
            <p className="text-gray-400 mb-4">{errorMessage}</p>
            <button
              onClick={resetUpload}
              className="btn-secondary"
            >
              Try Again
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass-card p-8"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              onChange={handleInputChange}
              className="hidden"
              id="file-upload"
            />

            <label
              htmlFor="file-upload"
              className="block cursor-pointer"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 mb-4 rounded-full flex items-center justify-center bg-glass-light transition-all duration-300 hover:bg-glass-heavy">
                  {isUploading ? (
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  ) : uploadStatus === 'parsing' ? (
                    <Loader2 className="w-8 h-8 text-ai animate-spin" />
                  ) : (
                    <UploadCloud className="w-8 h-8 text-gray-400" />
                  )}
                </div>

                <h3 className="text-lg font-semibold mb-2">
                  {isUploading
                    ? uploadStatus === 'parsing'
                      ? 'Analyzing your resume...'
                      : 'Uploading your resume...'
                    : 'Upload your resume'
                  }
                </h3>

                <p className="text-gray-400 text-sm mb-4">
                  Drag and drop or click to browse
                </p>

                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="px-2 py-1 bg-glass-light rounded">PDF</span>
                  <span className="px-2 py-1 bg-glass-light rounded">DOCX</span>
                  <span className="px-2 py-1 bg-glass-light rounded">TXT</span>
                  <span>Max 10MB</span>
                </div>
              </div>
            </label>
          </motion.div>
        )}
      </AnimatePresence>

      {(isUploading || uploadStatus === 'parsing') && (
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">
              {uploadStatus === 'parsing' ? 'Extracting and analyzing...' : 'Uploading file...'}
            </span>
            <span className="text-sm font-medium">{getProgressValue()}%</span>
          </div>
          <div className="h-2 bg-glass-light rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-ai"
              initial={{ width: 0 }}
              animate={{ width: `${getProgressValue()}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      )}

      {uploadStatus === 'success' && fileInfo && (
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
            <FileText className="w-5 h-5 text-green-400" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm">{fileInfo.name}</p>
            <p className="text-xs text-gray-400">Successfully parsed</p>
          </div>
          <button
            className="p-2 hover:bg-glass-light rounded-lg transition-colors"
            onClick={resetUpload}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {uploadStatus === 'idle' && !isUploading && fileInfo && (
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-glass-light flex items-center justify-center">
            <FileText className="w-5 h-5 text-gray-400" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm">{fileInfo.name}</p>
            <p className="text-xs text-gray-400">Ready to process</p>
          </div>
          <button
            className="p-2 hover:bg-glass-light rounded-lg transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <SampleResumeSelector />
    </div>
  );
}
