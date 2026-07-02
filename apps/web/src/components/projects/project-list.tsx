'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { t } from '@construction/i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { ProjectForm } from '@/components/projects/project-form';

interface ProjectManager {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
}

interface Project {
  id: string;
  companyId: string;
  name: string;
  description: string | null;
  status: string;
  priority: string;
  startDate: string | null;
  endDate: string | null;
  projectManager: ProjectManager | null;
  _count: {
    members: number;
    tasks: number;
  };
}

const statusStyles: Record<string, string> = {
  planning: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200',
  in_progress: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200',
  on_hold: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200',
  completed: 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-200',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200',
};

const priorityStyles: Record<string, string> = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
};

export function ProjectList() {
  const { addToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [showCreate, setShowCreate] = useState(false);

  function loadProjects() {
    setIsLoading(true);
    fetch('/api/v1/projects')
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(({ data }) => setProjects(data ?? []))
      .catch(() => addToast(t('error'), 'error'))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    loadProjects();
  }, [addToast]);

  function handleCreated() {
    setShowCreate(false);
    loadProjects();
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <p className="text-center text-muted-foreground">{t('loading')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('projects.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('projects.description')}</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>{t('projects.create')}</Button>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <p className="text-center text-muted-foreground">{t('projects.no_projects')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link key={project.id} href={`/dashboard/projects/${project.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{project.name}</CardTitle>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        statusStyles[project.status] ?? ''
                      }`}
                    >
                      {t(`projects.${project.status}`)}
                    </span>
                  </div>
                  {project.description && (
                    <CardDescription className="line-clamp-2">
                      {project.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        priorityStyles[project.priority] ?? ''
                      }`}
                    >
                      {t(`projects.${project.priority}`)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {project._count.members} {t('projects.members')} &middot; {project._count.tasks}{' '}
                      {t('projects.tasks')}
                    </span>
                    {project.projectManager && (
                      <span>
                        {project.projectManager.firstName} {project.projectManager.lastName}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {showCreate && (
        <ProjectForm
          onClose={() => setShowCreate(false)}
          onSuccess={handleCreated}
        />
      )}
    </div>
  );
}
