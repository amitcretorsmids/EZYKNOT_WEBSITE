import { USER_ROLES } from "@/constants/enums";

/**
 * Role-based permission matrix for Ezyknot Admin Panel and protected APIs.
 * Never trust client-provided roles; always verify server-side from Firestore/claims.
 */
export const ROLE_PERMISSIONS = {
  [USER_ROLES.SUPER_ADMIN]: ["*"],
  [USER_ROLES.ADMIN]: [
    "dashboard:view",
    "website:manage",
    "courses:manage",
    "categories:manage",
    "students:view",
    "students:manage",
    "internships:manage",
    "applications:manage",
    "academics:manage",
    "certificates:manage",
    "predictor:manage",
    "notifications:manage",
    "inquiries:manage",
    "settings:manage",
  ],
  [USER_ROLES.CONTENT_MANAGER]: [
    "dashboard:view",
    "website:manage",
    "courses:manage",
    "categories:manage",
    "academics:manage",
    "predictor:manage",
    "notifications:manage",
  ],
  [USER_ROLES.INTERNSHIP_MANAGER]: [
    "dashboard:view",
    "internships:manage",
    "applications:manage",
    "students:view",
    "inquiries:manage",
  ],
  [USER_ROLES.STUDENT]: [],
};

export function hasPermission(role, permission) {
  if (!role) return false;
  const permissions = ROLE_PERMISSIONS[role] || [];
  if (permissions.includes("*")) return true;
  return permissions.includes(permission);
}

export function isAdminRole(role) {
  return [
    USER_ROLES.SUPER_ADMIN,
    USER_ROLES.ADMIN,
    USER_ROLES.CONTENT_MANAGER,
    USER_ROLES.INTERNSHIP_MANAGER,
  ].includes(role);
}
