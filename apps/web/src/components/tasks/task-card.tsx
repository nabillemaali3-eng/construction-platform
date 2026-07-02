'use client';

import Link from 'next/link';

interface TaskCardProps {
  id: string;
  title: string;
  status: string;
  priority: string;
  progressPercentage: number;
  dueDate: string | null;
  category?: { id: string; name: string; color: string } | null;
  assigneeCount: number;
  commentCount: number;
  projectId: string;
}

const STATUS_COLORS: Record<string, string> = {
  todo: 'bg-gray-100 text-gray-700',
  in_progress: 'bg-blue-100 text-blue-700',
  under_review: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
};

const PRIORITY_ICONS: Record<string, string> = {
  low: '\u2193', critical: '\u2191\u2191',
};

export function TaskCard({ id, title, status, priority, progressPercentage, dueDate, category, assigneeCount, commentCount, projectId }: TaskCardProps) {
  return (
    <Link href={`/dashboard/projects/${projectId}/tasks?id=${id}`}
      className="block rounded-lg border p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium truncate">{title}</h4>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[status] || 'bg-gray-100 text-gray-700'}`}>
              {status.replace('_', ' ')}
            </span>
            {priority !== 'medium' && (
              <span className="inline-flex items-center text-xs text-muted-foreground">
                {PRIORITY_ICONS[priority] || ''} {priority}
              </span>
            )}
            {category && (
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs"
                style={{ backgroundColor: category.color + '20', color: category.color }}>
                {category.name}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="mt-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{progressPercentage}%</span>
          <div className="flex gap-3">
            <span>{assigneeCount} assigned</span>
            <span>{commentCount} comments</span>
          </div>
        </div>
        <div className="mt-1 h-1.5 w-full rounded-full bg-gray-100">
          <div className="h-1.5 rounded-full bg-primary transition-all"
            style={{ width: `${Math.min(progressPercentage, 100)}%` }} />
        </div>
      </div>
      {dueDate && (
        <p className="mt-2 text-xs text-muted-foreground">Due: {new Date(dueDate).toLocaleDateString()}</p>
      )}
    </Link>
  );
}
