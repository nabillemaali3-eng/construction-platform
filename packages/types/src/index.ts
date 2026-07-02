export * from './auth';
export * from './company';

// ─── Shared Domain Types ──────────────────────────────────────

export type TaskStatus = 'todo' | 'in_progress' | 'under_review' | 'completed' | 'approved' | 'rejected';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export type ProjectStatus = 'planning' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type ScheduleType = 'work' | 'absence' | 'time_off' | 'holiday' | 'training';

export type NotificationType =
  | 'task.assigned'
  | 'task.status_changed'
  | 'task.completed'
  | 'approval.requested'
  | 'approval.approved'
  | 'approval.rejected'
  | 'comment.added'
  | 'daily_plan.published'
  | 'daily_plan.updated'
  | 'project.member_added'
  | 'qhse.incident_reported'
  | 'system.upcoming_deadline';

export type SubscriptionPlan = 'free' | 'starter' | 'professional' | 'enterprise';
export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'canceled';

export type Language = 'en' | 'fr' | 'ar';

// ─── Base Entity ──────────────────────────────────────────────

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface TenantScoped extends BaseEntity {
  companyId: string;
}

// ─── Common Fields ────────────────────────────────────────────

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  data: T;
  meta?: PaginationMeta;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// ─── Role & Permission ────────────────────────────────────────

export interface Role {
  id: string;
  companyId: string;
  name: string;
  slug: string;
  description?: string | null;
  isSystem: boolean;
  priorityLevel: number;
  createdAt: string;
  updatedAt: string;
}

export interface RolePermission {
  id: string;
  roleId: string;
  permission: string;
}

// ─── User / Employee ──────────────────────────────────────────

export interface User {
  id: string;
  companyId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  jobTitle?: string | null;
  photoUrl?: string | null;
  roleId?: string | null;
  role?: Role | null;
  preferredLanguage: Language;
  isActive: boolean;
  emailVerifiedAt?: string | null;
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Project ──────────────────────────────────────────────────

export interface Project {
  id: string;
  companyId: string;
  name: string;
  description?: string | null;
  location?: string | null;
  clientName?: string | null;
  status: ProjectStatus;
  priority: TaskPriority;
  startDate?: string | null;
  endDate?: string | null;
  completedAt?: string | null;
  budget?: number | null;
  currency: string;
  projectManagerId?: string | null;
  projectManager?: User | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Task ─────────────────────────────────────────────────────

export interface Task {
  id: string;
  companyId: string;
  projectId: string;
  siteId?: string | null;
  categoryId?: string | null;
  parentTaskId?: string | null;
  title: string;
  description?: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  progressPercentage: number;
  startDate?: string | null;
  dueDate?: string | null;
  completedAt?: string | null;
  estimatedDurationMinutes?: number | null;
  actualDurationMinutes?: number | null;
  requiresApproval: boolean;
  location?: string | null;
  createdBy: string;
  assignedBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Approval ─────────────────────────────────────────────────

export interface Approval {
  id: string;
  companyId: string;
  projectId: string;
  taskId: string;
  requestedBy: string;
  status: ApprovalStatus;
  approvedBy?: string | null;
  rejectedBy?: string | null;
  rejectionReason?: string | null;
  note?: string | null;
  respondedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Notification ─────────────────────────────────────────────

export interface Notification {
  id: string;
  companyId: string;
  userId: string;
  type: NotificationType;
  title: string;
  body?: string | null;
  data?: Record<string, unknown>;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
}

// ─── TaskCategory ─────────────────────────────────────────────

export interface TaskCategory {
  id: string;
  companyId: string;
  name: string;
  color: string;
  icon?: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

// ─── TaskAssignment ───────────────────────────────────────────

export interface TaskAssignment {
  id: string;
  taskId: string;
  userId: string;
  createdAt: string;
  user?: User | null;
}

// ─── TaskComment ──────────────────────────────────────────────

export interface TaskComment {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  user?: User | null;
}

// ─── Attachment ───────────────────────────────────────────────

export interface Attachment {
  id: string;
  companyId: string;
  taskId?: string | null;
  projectId?: string | null;
  userId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  dailyReportId?: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

// ─── DailyReport / Site Diary ──────────────────────────────────

export interface DailyReport {
  id: string;
  companyId: string;
  projectId: string;
  date: string;
  title: string;
  description?: string | null;
  weather?: string | null;
  temperature?: number | null;
  windSpeed?: string | null;
  laborCount?: number | null;
  overtimeHours?: number | null;
  supervisorNotes?: string | null;
  workDone?: string | null;
  issuesEncountered?: string | null;
  plannedNextDay?: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Meeting ──────────────────────────────────────────────────

export interface Meeting {
  id: string;
  companyId: string;
  projectId?: string | null;
  title: string;
  description?: string | null;
  meetingDate: string;
  durationMinutes?: number | null;
  location?: string | null;
  meetingLink?: string | null;
  organizerId: string;
  status: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MeetingAttendee {
  id: string;
  meetingId: string;
  userId: string;
}

// ─── Site ─────────────────────────────────────────────────────

export interface Site {
  id: string;
  companyId: string;
  projectId: string;
  name: string;
  code?: string | null;
  description?: string | null;
  address?: string | null;
  geoLat?: number | null;
  geoLng?: number | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// ─── PunchItem ─────────────────────────────────────────────────

export type PunchItemSeverity = 'critical' | 'major' | 'minor';
export type PunchItemStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface PunchItem {
  id: string;
  companyId: string;
  projectId: string;
  taskId?: string | null;
  title: string;
  description?: string | null;
  severity: PunchItemSeverity;
  location?: string | null;
  status: PunchItemStatus;
  dueDate?: string | null;
  assignedTo?: string | null;
  resolvedAt?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── RFI ───────────────────────────────────────────────────────

export type RfiStatus = 'draft' | 'sent' | 'answered' | 'closed';

export interface Rfi {
  id: string;
  companyId: string;
  projectId: string;
  taskId?: string | null;
  number: number;
  subject: string;
  description?: string | null;
  status: RfiStatus;
  requestedBy: string;
  assignedTo?: string | null;
  response?: string | null;
  respondedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}
