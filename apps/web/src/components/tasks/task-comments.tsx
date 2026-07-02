'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; firstName: string; lastName: string; photoUrl: string | null };
}

interface TaskCommentsProps {
  taskId: string;
}

export function TaskComments({ taskId }: TaskCommentsProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const { addToast } = useToast();
  const listRef = useRef<HTMLDivElement>(null);

  async function loadComments() {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/tasks/${taskId}/comments`);
      if (res.ok) setComments(await res.json());
    } catch {
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadComments(); }, [taskId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/v1/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim() }),
      });
      if (!res.ok) throw new Error();
      setContent('');
      await loadComments();
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    } catch {
      addToast('Failed to post comment', 'error');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="font-semibold">Comments ({comments.length})</h3>
      <div ref={listRef} className="max-h-64 space-y-3 overflow-y-auto">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No comments yet.</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="rounded-lg border p-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">{c.user.firstName} {c.user.lastName}</span>
                <span className="text-xs text-muted-foreground">{new Date(c.createdAt).toLocaleString()}</span>
              </div>
              <p className="mt-1 text-sm">{c.content}</p>
            </div>
          ))
        )}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input value={content} onChange={(e) => setContent(e.target.value)}
          className="flex-1 rounded-md border border-input bg-transparent px-3 py-2 text-sm"
          placeholder="Write a comment..." />
        <Button type="submit" size="sm" disabled={sending || !content.trim()}>
          {sending ? 'Posting...' : 'Post'}
        </Button>
      </form>
    </div>
  );
}
