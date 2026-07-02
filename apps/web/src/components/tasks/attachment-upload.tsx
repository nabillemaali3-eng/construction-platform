'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface AttachmentUploadProps {
  taskId?: string;
  projectId?: string;
  onUploaded: () => void;
}

export function AttachmentUpload({ taskId, projectId, onUploaded }: AttachmentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addToast } = useToast();

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      addToast('File too large (max 10MB)', 'error');
      return;
    }

    setUploading(true);
    try {
      const res = await fetch('/api/v1/attachments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(taskId ? { taskId } : {}),
          ...(projectId ? { projectId } : {}),
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
          url: '', // placeholder — real upload to Supabase Storage would go here
        }),
      });
      if (!res.ok) throw new Error();
      addToast('File attached', 'success');
      onUploaded();
    } catch {
      addToast('Failed to upload file', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  return (
    <div>
      <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} />
      <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
        {uploading ? 'Uploading...' : 'Attach File'}
      </Button>
    </div>
  );
}
