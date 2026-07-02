'use client';

import { useEffect, useState } from 'react';
import { t } from '@construction/i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Avatar, getInitials } from '@/components/ui/avatar';
import { useToast } from '@/components/ui/toast';

interface ProjectMemberUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
  jobTitle: string | null;
}

interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  user: ProjectMemberUser;
}

interface ProjectMembersProps {
  projectId: string;
}

export function ProjectMembers({ projectId }: ProjectMembersProps) {
  const { addToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<ProjectMemberUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState('member');
  const [isSaving, setIsSaving] = useState(false);

  function loadMembers() {
    setIsLoading(true);
    fetch(`/api/v1/projects/${projectId}/members`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(({ data }) => setMembers(data ?? []))
      .catch(() => addToast(t('error'), 'error'))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    loadMembers();
  }, [projectId, addToast]);

  function openAddDialog() {
    setShowAdd(true);
    setIsSaving(true);
    Promise.all([
      fetch('/api/v1/employees?isActive=true').then((r) => r.json()),
    ])
      .then(([empRes]) => {
        const allUsers: ProjectMemberUser[] = (empRes.data ?? []).map((e: { id: string; email: string; firstName: string; lastName: string; photoUrl: string | null; jobTitle: string | null }) => ({
          id: e.id,
          email: e.email,
          firstName: e.firstName,
          lastName: e.lastName,
          photoUrl: e.photoUrl,
          jobTitle: e.jobTitle,
        }));
        const memberIds = new Set(members.map((m) => m.userId));
        setAvailableUsers(allUsers.filter((u) => !memberIds.has(u.id)));
      })
      .catch(() => addToast(t('error'), 'error'))
      .finally(() => setIsSaving(false));
  }

  async function handleAddMember() {
    if (!selectedUserId) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: selectedUserId, role: selectedRole }),
      });
      if (!res.ok) {
        const err = await res.json();
        addToast(err.error?.message ?? t('error'), 'error');
        return;
      }
      addToast(t('members.add_success'), 'success');
      setShowAdd(false);
      setSelectedUserId('');
      setSelectedRole('member');
      loadMembers();
    } catch {
      addToast(t('error'), 'error');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRemoveMember(memberId: string) {
    if (!confirm(t('members.remove_confirm'))) return;
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/members/${memberId}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        addToast(t('error'), 'error');
        return;
      }
      addToast(t('members.remove_success'), 'success');
      setMembers((prev) => prev.filter((m) => m.id !== memberId));
    } catch {
      addToast(t('error'), 'error');
    }
  }

  async function handleRoleChange(memberId: string, role: string) {
    try {
      const res = await fetch(`/api/v1/projects/${projectId}/members/${memberId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) {
        addToast(t('error'), 'error');
        return;
      }
      addToast(t('members.role_update_success'), 'success');
      setMembers((prev) => prev.map((m) => (m.id === memberId ? { ...m, role } : m)));
    } catch {
      addToast(t('error'), 'error');
    }
  }

  if (isLoading && members.length === 0) {
    return (
      <Card>
        <CardContent className="py-8">
          <p className="text-center text-muted-foreground">{t('loading')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base">{t('members.title')}</CardTitle>
            <CardDescription>{members.length} {t('projects.members')}</CardDescription>
          </div>
          <Button size="sm" onClick={openAddDialog}>
            {t('members.add')}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            {t('members.no_members')}
          </p>
        ) : (
          <div className="space-y-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <Avatar
                    size="sm"
                    src={member.user.photoUrl}
                    fallback={getInitials(`${member.user.firstName} ${member.user.lastName}`)}
                  />
                  <div>
                    <p className="text-sm font-medium">
                      {member.user.firstName} {member.user.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">{member.user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    className="flex h-8 rounded-md border border-input bg-transparent px-2 py-1 text-xs shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={member.role}
                    onChange={(e) => handleRoleChange(member.id, e.target.value)}
                  >
                    <option value="member">{t('members.member')}</option>
                    <option value="manager">{t('members.manager')}</option>
                    <option value="viewer">{t('members.viewer')}</option>
                  </select>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => handleRemoveMember(member.id)}
                  >
                    {t('members.remove')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>{t('members.add')}</CardTitle>
              <CardDescription>{t('members.add_description')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="add-user">{t('members.select_user')}</Label>
                <select
                  id="add-user"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                >
                  <option value="">{t('members.select_user')}</option>
                  {availableUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.firstName} {u.lastName} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-role">{t('members.role')}</Label>
                <select
                  id="add-role"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                >
                  <option value="member">{t('members.member')}</option>
                  <option value="manager">{t('members.manager')}</option>
                  <option value="viewer">{t('members.viewer')}</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setShowAdd(false)}>
                  {t('cancel')}
                </Button>
                <Button onClick={handleAddMember} loading={isSaving}>
                  {t('members.add')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Card>
  );
}
