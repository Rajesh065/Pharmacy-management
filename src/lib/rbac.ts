export const ROLES = [
  "OWNER",
  "ADMIN",
  "MANAGER",
  "PHARMACIST",
  "CLIENT",
] as const;

export type UserRole = (typeof ROLES)[number];

export interface AuthUserContext {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  branchId: string | null;
  emailVerified: boolean;
  active: boolean;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  OWNER: "Owner / Chief Pharmacist",
  ADMIN: "Admin Compliance & Ops",
  MANAGER: "Regional Branch Manager",
  PHARMACIST: "Licensed Pharmacist",
  CLIENT: "Patient / Partner Clinic",
};

export const ROLE_DASHBOARD_PATHS: Record<UserRole, string> = {
  OWNER: "/dashboard/owner",
  ADMIN: "/dashboard/admin",
  MANAGER: "/dashboard/manager",
  PHARMACIST: "/dashboard/pharmacist",
  CLIENT: "/dashboard/client",
};

export function isElevatedRole(role: string): boolean {
  return role === "OWNER" || role === "ADMIN";
}

export function isStaffRole(role: string): boolean {
  return (
    role === "OWNER" ||
    role === "ADMIN" ||
    role === "MANAGER" ||
    role === "PHARMACIST"
  );
}

export function hasRequiredRole(
  userRole: string,
  allowedRoles: readonly UserRole[]
): boolean {
  return allowedRoles.includes(userRole as UserRole);
}

export function canAccessBranch(
  user: AuthUserContext,
  targetBranchId: string | null | undefined
): boolean {
  if (isElevatedRole(user.role)) return true;
  if (!targetBranchId) return false;
  if (user.role === "MANAGER" || user.role === "PHARMACIST") {
    return user.branchId === targetBranchId;
  }
  return false;
}

export function canAccessPrescription(
  user: AuthUserContext,
  prescription: {
    branchId: string;
    patientClinic?: { ownerUserId: string | null } | null;
  }
): boolean {
  if (isElevatedRole(user.role)) return true;
  if (user.role === "MANAGER" || user.role === "PHARMACIST") {
    return user.branchId === prescription.branchId;
  }
  if (user.role === "CLIENT") {
    return prescription.patientClinic?.ownerUserId === user.id;
  }
  return false;
}

export function canAccessQuote(
  user: AuthUserContext,
  quote: {
    branchId: string;
    patientClinic?: { ownerUserId: string | null } | null;
  }
): boolean {
  if (isElevatedRole(user.role)) return true;
  if (user.role === "MANAGER" || user.role === "PHARMACIST") {
    return user.branchId === quote.branchId;
  }
  if (user.role === "CLIENT") {
    return quote.patientClinic?.ownerUserId === user.id;
  }
  return false;
}
