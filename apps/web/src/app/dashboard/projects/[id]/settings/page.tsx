'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { t } from '@construction/i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/toast';
import { ProjectForm } from '@/components/projects/project-form';
import { ProjectMembers } from '@/components/projects/project-members';

interface ProjectSettings {
  id: string;
  name: string;
  description: string | null;
  status: string;
  priority: string;
}

export default function ProjectSettingsPage() {
  const params = useParams<{ id: string }>();
  const { addToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [project, setProject] = useState<ProjectSettings | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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

  async function handleDelete() {
    if (!confirm(t('projects.delete_confirm'))) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/v1/projects/${params.id}`, { method: 'DELETE' });
      if (!res.ok) {
        addToast(t('error'), 'error');
        return;
      }
      addToast(t('projects.delete_success'), 'success');
      window.location.href = '/dashboard/projects';
    } catch {
      addToast(t('error'), 'error');
    } finally {
      setIsDeleting(false);
    }
  }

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
      <div className="flex items-center gap-4">
        <Link href={`/dashboard/projects/${params.id}`}>
          <Button variant="ghost" size="sm">&larr; {t('back')}</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{t('projects.settings_title')}</h1>
          <p className="text-sm text-muted-foreground">{project.name}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('projects.edit')}</CardTitle>
          <CardDescription>{t('projects.settings_title')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => setShowEdit(true)}>
            {t('projects.edit')}
          </Button>
        </CardContent>
      </Card>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle className="text-destructive">{t('delete')}</CardTitle>
          <CardDescription>{t('projects.delete_confirm')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="destructive"
            onClick={handleDelete}
            loading={isDeleting}
          >
            {t('projects.delete')}
          </Button>
        </CardContent>
      </Card>

      <Separator />

      <ProjectMembers projectId={params.id} />

      {showEdit && (
        <ProjectForm
          project={{
            id: project.id,
            name: project.name,
            description: project.description,
            location: null,
            clientName: null,
            status: project.status,
            priority: project.priority,
            startDate: null,
            endDate: null,
            budget: null,
            currency: 'MAD',
            projectManagerId: null,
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
