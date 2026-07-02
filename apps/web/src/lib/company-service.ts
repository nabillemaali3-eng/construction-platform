import { prisma } from '@construction/database';
import { createServerAuthClient } from '@construction/auth/server';
import type { CompanyProfile } from '@construction/types';

function toCompanyProfile(company: {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  website: string | null;
  phone: string | null;
  address: string | null;
  subscriptionPlan: string;
  subscriptionStatus: string;
  trialEndsAt: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): CompanyProfile {
  return {
    id: company.id,
    name: company.name,
    slug: company.slug,
    logoUrl: company.logoUrl,
    website: company.website,
    phone: company.phone,
    address: company.address,
    subscriptionPlan: company.subscriptionPlan,
    subscriptionStatus: company.subscriptionStatus,
    trialEndsAt: company.trialEndsAt?.toISOString() ?? null,
    isActive: company.isActive,
    createdAt: company.createdAt.toISOString(),
    updatedAt: company.updatedAt.toISOString(),
  };
}

export async function getCurrentCompany(): Promise<CompanyProfile | null> {
  const supabase = await createServerAuthClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();

  if (!authUser) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: authUser.id },
    select: { companyId: true },
  });

  if (!dbUser) return null;

  const company = await prisma.company.findUnique({
    where: { id: dbUser.companyId },
  });

  return company ? toCompanyProfile(company) : null;
}

export async function updateCompany(
  userId: string,
  data: { name?: string; website?: string; phone?: string; address?: string },
): Promise<CompanyProfile> {
  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { companyId: true },
  });

  if (!dbUser) {
    throw new Error('User not found');
  }

  const company = await prisma.company.update({
    where: { id: dbUser.companyId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.website !== undefined && { website: data.website }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.address !== undefined && { address: data.address }),
    },
  });

  return toCompanyProfile(company);
}
