import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('validation.email_invalid'),
  password: z.string().min(1, 'validation.password_required'),
});

export const registerSchema = z.object({
  companyName: z.string().min(2, 'validation.company_name_min').max(100),
  email: z.string().email('validation.email_invalid'),
  password: z.string().min(8, 'validation.password_min').max(128),
  firstName: z.string().min(1, 'validation.first_name_required').max(50),
  lastName: z.string().min(1, 'validation.last_name_required').max(50),
  phone: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('validation.email_invalid'),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8, 'validation.password_min').max(128),
  tokenHash: z.string().min(1),
});

export const inviteSchema = z.object({
  email: z.string().email('validation.email_invalid'),
  roleId: z.string().uuid().optional(),
});

export const acceptInvitationSchema = z.object({
  token: z.string().min(1),
  firstName: z.string().min(1, 'validation.first_name_required').max(50),
  lastName: z.string().min(1, 'validation.last_name_required').max(50),
  password: z.string().min(8, 'validation.password_min').max(128),
  phone: z.string().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type InviteFormData = z.infer<typeof inviteSchema>;
export type AcceptInvitationFormData = z.infer<typeof acceptInvitationSchema>;
