import { describe, it, expect } from 'vitest';

// Static test to validate permission naming conventions
const PERMISSIONS = [
  'projects.create',
  'projects.view',
  'projects.edit',
  'projects.delete',
  'tasks.create',
  'tasks.assign',
  'tasks.approve',
  'attachments.upload',
  'attachments.view',
  'billing.access',
  'admin.access',
  'users.manage',
] as const;

describe('Permission naming', () => {
  it('all permissions follow resource.action format', () => {
    for (const p of PERMISSIONS) {
      expect(p).toMatch(/^[a-z]+\.[a-z]+$/);
    }
  });

  it('has no duplicate permissions', () => {
    const unique = new Set(PERMISSIONS);
    expect(unique.size).toBe(PERMISSIONS.length);
  });
});
