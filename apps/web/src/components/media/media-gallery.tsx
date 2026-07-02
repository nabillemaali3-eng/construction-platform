'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface MediaGalleryProps {
  taskId?: string;
  projectId?: string;
  dailyReportId?: string;
  punchItemId?: string;
  concretePourId?: string;
  refreshKey?: number;
}

export function MediaGallery({ refreshKey = 0, ...entityIds }: MediaGalleryProps) {
  const [photos, setPhotos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const { addToast } = useToast();

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (entityIds.taskId) params.set('taskId', entityIds.taskId);
      if (entityIds.projectId) params.set('projectId', entityIds.projectId);
      if (entityIds.dailyReportId) params.set('dailyReportId', entityIds.dailyReportId);
      if (entityIds.punchItemId) params.set('punchItemId', entityIds.punchItemId);
      if (entityIds.concretePourId) params.set('concretePourId', entityIds.concretePourId);
      const res = await fetch(`/api/v1/attachments?${params}`);
      if (res.ok) {
        const data = await res.json();
        setPhotos(data.data ?? data);
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, [entityIds.taskId, entityIds.projectId, entityIds.dailyReportId, entityIds.punchItemId, entityIds.concretePourId]);

  useEffect(() => { loadPhotos() }, [loadPhotos, refreshKey]);

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/v1/attachments/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setPhotos((prev) => prev.filter((p) => p.id !== id));
        addToast('Photo deleted', 'success');
      } else addToast('Failed to delete', 'error');
    } catch { addToast('Network error', 'error'); }
  }

  const imagePhotos = photos.filter((p) => p.mimeType?.startsWith('image/'));

  return (
    <div>
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading photos...</p>
      ) : imagePhotos.length === 0 ? (
        <p className="text-sm text-muted-foreground">No photos yet.</p>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
          {imagePhotos.map((photo) => (
            <div key={photo.id} className="group relative aspect-square overflow-hidden rounded-lg border">
              <img
                src={photo.url}
                alt={photo.fileName}
                className="h-full w-full cursor-pointer object-cover transition-transform hover:scale-105"
                onClick={() => setLightboxUrl(photo.url)}
              />
              <button
                onClick={() => handleDelete(photo.id)}
                className="absolute right-1 top-1 hidden rounded-full bg-black/60 p-1 text-white group-hover:block"
                title="Delete"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <img src={lightboxUrl} alt="Full size" className="max-h-full max-w-full rounded-lg object-contain" />
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-4 text-white"
            onClick={() => setLightboxUrl(null)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </Button>
        </div>
      )}
    </div>
  );
}
