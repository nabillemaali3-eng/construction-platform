// ─── Auth Request / Response Types ───────────────────────────

export interface RegisterRequest {
  companyName: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    jobTitle: string | null;
    photoUrl: string | null;
    preferredLanguage: string;
    isActive: boolean;
    company: {
      id: string;
      name: string;
      slug: string;
      subscriptionPlan: string;
      subscriptionStatus: string;
    };
    role: {
      id: string;
      name: string;
      slug: string;
    } | null;
    permissions: string[];
  };
  session: {
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
  };
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  password: string;
  tokenHash: string;
}

export interface InviteRequest {
  email: string;
  roleId?: string;
}

export interface AcceptInvitationRequest {
  token: string;
  firstName: string;
  lastName: string;
  password: string;
  phone?: string;
}

export interface InvitationResponse {
  id: string;
  companyId: string;
  companyName: string;
  email: string;
  roleId: string | null;
  roleName: string | null;
  token: string;
  expiresAt: string;
  acceptedAt: string | null;
}

export interface UserProfile {
  id: string;
  companyId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  jobTitle: string | null;
  photoUrl: string | null;
  preferredLanguage: string;
  isActive: boolean;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  role: {
    id: string;
    name: string;
    slug: string;
  } | null;
}
