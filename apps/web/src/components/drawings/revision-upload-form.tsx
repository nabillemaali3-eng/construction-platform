'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';

const revisionSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  description: z.string().min(1, 'Description is required'),
  fileUrl: z.string().min(1, 'File URL is required'),
  fileSize: z.number().optional(),
  comments: z.string().optional(),
});

type RevisionFormData = z.infer<typeof revisionSchema>;

interface RevisionUploadFormProps {
  drawingId: string;
  onSave: () => void;
  onCancel: () => void;
}

export function RevisionUploadForm({ drawingId, onSave, onCancel }: RevisionUploadFormProps) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [comments, setComments] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const mutation = useMutation({
    mutationFn: async (data: RevisionFormData) => {
      const res = await fetch(`/api/v1/drawings/${drawingId}/revisions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          fileSize: data.fileSize || undefined,
          comments: data.comments || undefined,
        }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['revisions'] });
      addToast('Revision uploaded', 'success');
      onSave();
    },
    onError: () => addToast('Failed to upload revision', 'error'),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = revisionSchema.safeParse({
      date,
      description,
      fileUrl,
      fileSize: fileSize ? Number(fileSize) : undefined,
      comments: comments || undefined,
    });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        fieldErrors[issue.path[0] as string] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    mutation.mutate(result.data);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onCancel}>
      <div className="w-full max-w-lg rounded-lg border bg-background p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">Upload Revision</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rev-date">Date *</Label>
            <Input id="rev-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            {errors.date && <p className="text-xs text-red-600">{errors.date}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="rev-desc">Description *</Label>
            <textarea id="rev-desc" value={description} onChange={(e) => setDescription(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="e.g. Revised column layout" required />
            {errors.description && <p className="text-xs text-red-600">{errors.description}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="rev-fileUrl">File URL *</Label>
            <Input id="rev-fileUrl" value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="https://..." required />
            {errors.fileUrl && <p className="text-xs text-red-600">{errors.fileUrl}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="rev-fileSize">File Size (bytes)</Label>
            <Input id="rev-fileSize" type="number" value={fileSize} onChange={(e) => setFileSize(e.target.value)} placeholder="Optional" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rev-comments">Comments</Label>
            <textarea id="rev-comments" value={comments} onChange={(e) => setComments(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Optional comments" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Uploading...' : 'Upload'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
