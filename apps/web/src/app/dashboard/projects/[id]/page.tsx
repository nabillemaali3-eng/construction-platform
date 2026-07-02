'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { t } from '@construction/i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Avatar } from '@/components/ui/avatar';
import { useToast } from '@/components/ui/toast';
import { ProjectForm } from '@/components/projects/project-form';
import { ProjectMembers } from '@/components/projects/project-members';

interface ProjectDetail {
  id: string;
  companyId: string;
  name: string;
  description: string | null;
  location: string | null;
  clientName: string | null;
  status: string;
  priority: string;
  startDate: string | null;
  endDate: string | null;
  completedAt: string | null;
  budget: number | null;
  currency: string;
  projectManagerId: string | null;
  projectManager: {
    id: string;
    firstName: string;
    lastName: string;
    photoUrl: string | null;
    email: string;
  } | null;
  createdAt: string;
  updatedAt: string;
  _count: {
    members: number;
    tasks: number;
    sites: number;
  };
}

const statusStyles: Record<string, string> = {
  planning: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200',
  in_progress: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200',
  on_hold: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200',
  completed: 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-200',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200',
};

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const { addToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [showEdit, setShowEdit] = useState(false);

  function loadProject() {
    setIsLoading(true);
    fetch(`/api/v1/projects/${params.id}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(({ data }) => setProject(data))
      .catch(() => addToast(t('error'), 'error'))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    loadProject();
  }, [params.id, addToast]);

  if (isLoading) {
    return (
      <div className="flex flex-1 p-6 lg:p-8">
        <Card className="w-full">
          <CardContent className="py-12">
            <p className="text-center text-muted-foreground">{t('loading')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-1 p-6 lg:p-8">
        <Card className="w-full">
          <CardContent className="py-12">
            <p className="text-center text-muted-foreground">{t('error')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/projects">
            <Button variant="ghost" size="sm">&larr; {t('back')}</Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{project.name}</h1>
            <p className="text-sm text-muted-foreground">{project.clientName ?? t('projects.description')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowEdit(true)}>
            {t('edit')}
          </Button>
          <Link href={`/dashboard/projects/${project.id}/settings`}>
            <Button variant="ghost">{t('settings.title')}</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('projects.status')}</CardTitle>
          </CardHeader>
          <CardContent>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-medium ${
                statusStyles[project.status] ?? ''
              }`}
            >
              {t(`projects.${project.status}`)}
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('projects.priority')}</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-medium bg-slate-100 text-slate-700">
              {t(`projects.${project.priority}`)}
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('projects.manager')}</CardTitle>
          </CardHeader>
          <CardContent>
            {project.projectManager ? (
              <div className="flex items-center gap-2">
                <Avatar size="sm" src={project.projectManager.photoUrl} fallback={project.projectManager.firstName[0]} />
                <span className="text-sm">
                  {project.projectManager.firstName} {project.projectManager.lastName}
                </span>
              </div>
            ) : (
              <span className="text-sm text-muted-foreground">-</span>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('projects.detail_title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {project.description && (
              <div>
                <span className="text-sm text-muted-foreground">{t('projects.description')}</span>
                <p className="text-sm">{project.description}</p>
              </div>
            )}
            {project.location && (
              <div>
                <span className="text-sm text-muted-foreground">{t('projects.location')}</span>
                <p className="text-sm">{project.location}</p>
              </div>
            )}
            {project.clientName && (
              <div>
                <span className="text-sm text-muted-foreground">{t('projects.client')}</span>
                <p className="text-sm">{project.clientName}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              {project.startDate && (
                <div>
                  <span className="text-sm text-muted-foreground">{t('projects.start_date')}</span>
                  <p className="text-sm">{new Date(project.startDate).toLocaleDateString()}</p>
                </div>
              )}
              {project.endDate && (
                <div>
                  <span className="text-sm text-muted-foreground">{t('projects.end_date')}</span>
                  <p className="text-sm">{new Date(project.endDate).toLocaleDateString()}</p>
                </div>
              )}
            </div>
            {project.budget !== null && (
              <div>
                <span className="text-sm text-muted-foreground">{t('projects.budget')}</span>
                <p className="text-sm">{project.currency} {Number(project.budget).toLocaleString()}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('projects.tasks')}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm text-muted-foreground">{t('projects.members')}</dt>
                <dd className="text-2xl font-bold">{project._count.members}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">{t('projects.tasks')}</dt>
                <dd className="text-2xl font-bold">{project._count.tasks}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4 border-b pb-2">
        <Link href={`/dashboard/projects/${project.id}`} className="text-sm font-medium text-primary border-b-2 border-primary pb-2">Overview</Link>
        <Link href={`/dashboard/projects/${project.id}/tasks`} className="text-sm text-muted-foreground hover:text-foreground pb-2">Tasks ({project._count.tasks})</Link>
        <Link href={`/dashboard/projects/${project.id}/sites`} className="text-sm text-muted-foreground hover:text-foreground pb-2">Sites</Link>
        <Link href={`/dashboard/projects/${project.id}/reports`} className="text-sm text-muted-foreground hover:text-foreground pb-2">Reports</Link>
      </div>

      <ProjectMembers projectId={project.id} />

      {showEdit && (
        <ProjectForm
          project={{
            id: project.id,
            name: project.name,
            description: project.description,
            location: project.location,
            clientName: project.clientName,
            status: project.status,
            priority: project.priority,
            startDate: project.startDate,
            endDate: project.endDate,
            budget: project.budget,
            currency: project.currency,
            projectManagerId: project.projectManagerId,
          }}
          onClose={() => setShowEdit(false)}
          onSuccess={() => {
            setShowEdit(false);
            loadProject();
          }}
        />
      )}
    </div>
  );
}
