export const ROLES = {
  ADMIN: 'admin',
  HIRING_MANAGER: 'hiring_manager',
  RECRUITER: 'recruiter',
};

export const ROLE_LABELS = {
  admin: 'Admin',
  hiring_manager: 'Hiring Manager',
  recruiter: 'Recruiter',
};

export const ROLE_COLORS = {
  admin: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  hiring_manager: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  recruiter: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
};

export const hasPermission = (userRole, allowedRoles) => {
  return allowedRoles.includes(userRole);
};

export const canManageJobs = (role) =>
  hasPermission(role, [ROLES.ADMIN, ROLES.HIRING_MANAGER]);

export const canUploadCVs = (role) =>
  hasPermission(role, [ROLES.ADMIN, ROLES.RECRUITER]);

export const canManageUsers = (role) =>
  hasPermission(role, [ROLES.ADMIN]);

export const canViewStats = (role) =>
  hasPermission(role, [ROLES.ADMIN, ROLES.HIRING_MANAGER]);

export const canExport = (role) =>
  hasPermission(role, [ROLES.ADMIN, ROLES.HIRING_MANAGER]);
