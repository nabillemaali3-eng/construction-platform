'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface PhotoCaptureProps {
  onPhotoCaptured: (attachment: any) => void;
  taskId?: string;
  projectId?: string;
  dailyReportId?: string;
  punchItemId?: string;
  concretePourId?: string;
}

export function PhotoCapture({ onPhotoCaptured, ...entityIds }: PhotoCaptureProps) {
  const [capturing, setCapturing] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { addToast } = useToast();

  const startCamera = useCallback(async () => {
    setCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch {
      addToast('Camera not available. Use file upload instead.', 'warning');
      setCapturing(false);
    }
  }, [addToast]);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    setPreview(canvas.toDataURL('image/jpeg', 0.8));

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCapturing(false);
  }, []);

  const cancelCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCapturing(false);
  }, []);

  const uploadPhoto = useCallback(async (dataUrl: string) => {
    setUploading(true);
    try {
      const byteString = atob(dataUrl.split(',')[1] ?? '');
      const mimeType = dataUrl.split(',')[0]?.split(':')[1]?.split(';')[0] ?? 'image/jpeg';
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);

      const res = await fetch('/api/v1/attachments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...entityIds,
          fileName: `photo_${Date.now()}.jpg`,
          fileSize: ab.byteLength,
          mimeType,
          url: dataUrl,
        }),
      });

      if (!res.ok) throw new Error();
      const attachment = await res.json();
      addToast('Photo saved', 'success');
      onPhotoCaptured(attachment);
      setPreview(null);
    } catch {
      addToast('Failed to upload photo', 'error');
    }
    setUploading(false);
  }, [entityIds, onPhotoCaptured, addToast]);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      addToast('File too large (max 10MB)', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      uploadPhoto(dataUrl);
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <div className="space-y-2">
      <canvas ref={canvasRef} className="hidden" />

      {preview ? (
        <div className="space-y-2">
          <img src={preview} alt="Preview" className="max-h-48 rounded-lg object-cover" />
          <div className="flex gap-2">
            <Button size="sm" onClick={() => { setPreview(null); startCamera(); }} disabled={uploading}>
              Retake
            </Button>
            <Button size="sm" onClick={() => uploadPhoto(preview)} disabled={uploading}>
              {uploading ? 'Saving...' : 'Save Photo'}
            </Button>
          </div>
        </div>
      ) : capturing ? (
        <div className="space-y-2">
          <video ref={videoRef} autoPlay playsInline className="max-h-48 w-full rounded-lg bg-black" />
          <div className="flex gap-2">
            <Button size="sm" onClick={capturePhoto}>Capture</Button>
            <Button size="sm" variant="ghost" onClick={cancelCamera}>Cancel</Button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={startCamera}>
            Take Photo
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
            Upload Photo
          </Button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
        </div>
      )}
    </div>
  );
}
