import { useState, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import { Upload, FileText, Trash2, Star, CheckCircle } from 'lucide-react';
import { Resume } from '../../types';
import { Button } from '../ui/Button';

interface ResumeUploadProps {
  resumes: Resume[];
  onUpload: (resume: Resume) => void;
  onDelete: (id: string) => void;
  onSetPrimary: (id: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

export function ResumeUpload({ resumes, onUpload, onDelete, onSetPrimary }: ResumeUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const dropzoneRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!isDragging) {
      setIsDragging(true);
      gsap.to(dropzoneRef.current, { scale: 1.01, borderColor: '#10b981', duration: 0.2, ease: 'power2.out' });
    }
  }, [isDragging]);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
    gsap.to(dropzoneRef.current, { scale: 1, borderColor: '#e2e8f0', duration: 0.2, ease: 'power2.out' });
  }, []);

  const processFile = useCallback((file: File) => {
    if (!file.name.endsWith('.pdf')) {
      alert('Only PDF files are accepted.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be under 10MB.');
      return;
    }

    setUploading(true);
    setIsDragging(false);
    gsap.to(dropzoneRef.current, { scale: 1, borderColor: '#e2e8f0', duration: 0.2 });

    setTimeout(() => {
      const newResume: Resume = {
        id: `resume-${Date.now()}`,
        candidate_id: 'candidate-001',
        name: file.name,
        size: file.size,
        url: '#',
        is_primary: resumes.length === 0,
        created_at: new Date().toISOString(),
      };
      onUpload(newResume);
      setUploading(false);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    }, 1200);
  }, [resumes.length, onUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  return (
    <div>
      {/* Dropzone */}
      <div
        ref={dropzoneRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={[
          'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors duration-150',
          isDragging ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50',
        ].join(' ')}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className={[
          'w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 transition-colors',
          isDragging ? 'bg-emerald-100' : 'bg-slate-100',
        ].join(' ')}>
          {uploading ? (
            <span className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          ) : uploadSuccess ? (
            <CheckCircle size={20} className="text-emerald-500" />
          ) : (
            <Upload size={20} className={isDragging ? 'text-emerald-500' : 'text-slate-400'} />
          )}
        </div>

        <p className="text-sm font-medium text-slate-700 mb-1">
          {uploading ? 'Uploading...' : uploadSuccess ? 'Upload successful!' : 'Drop your resume here'}
        </p>
        <p className="text-xs text-slate-400">
          {uploading ? 'Processing your file' : 'PDF only — max 10MB'}
        </p>
        {!uploading && !uploadSuccess && (
          <Button variant="outline" size="sm" className="mt-4" onClick={e => { e.stopPropagation(); fileInputRef.current?.click(); }}>
            Browse Files
          </Button>
        )}
      </div>

      {/* Resume list */}
      {resumes.length > 0 && (
        <div className="mt-4 flex flex-col gap-2">
          {resumes.map(resume => (
            <div
              key={resume.id}
              className={[
                'flex items-center gap-3 p-3.5 rounded-xl border transition-colors',
                resume.is_primary ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 bg-white',
              ].join(' ')}
            >
              <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                <FileText size={16} className="text-red-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{resume.name}</p>
                <p className="text-xs text-slate-400">{formatBytes(resume.size)}</p>
              </div>
              {resume.is_primary && (
                <span className="text-xs bg-emerald-100 text-emerald-700 rounded-full px-2 py-0.5 font-medium flex-shrink-0">
                  Primary
                </span>
              )}
              <div className="flex items-center gap-1">
                {!resume.is_primary && (
                  <button
                    onClick={() => onSetPrimary(resume.id)}
                    title="Set as primary"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-amber-50 transition-colors"
                  >
                    <Star size={13} />
                  </button>
                )}
                <button
                  onClick={() => onDelete(resume.id)}
                  title="Delete resume"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
