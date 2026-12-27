// ===================================================================
// permissions.js: who can do what in the admin portal
// -------------------------------------------------------------------
// This only decides which buttons look greyed out. The real lock is in
// the backend (api/permissions.py). If a rule changes, change BOTH.
// Viewing pages is open to every portal user, so it is not listed here.
// ===================================================================

export const NO_PERMISSION_MESSAGE =
  "You don't have permission for this. Ask an Owner.";

const OWNER_ONLY = ['owner'];
const OWNER_AND_ADMIN = ['owner', 'admin'];

const ROLES_ALLOWED = {
  createDonor:           OWNER_AND_ADMIN,
  updateDonor:           OWNER_AND_ADMIN,
  sendEmail:             OWNER_AND_ADMIN,

  deleteDonor:           OWNER_ONLY,
  downloadReports:       OWNER_ONLY,
  manageFunds:           OWNER_ONLY,
  managePaymentAccounts: OWNER_ONLY,
  manageUsers:           OWNER_ONLY,
};

// Example: canDo('viewer', 'deleteDonor') -> false
// An unknown role or an unknown action is always refused.
export function canDo(role, action) {
  const rolesAllowed = ROLES_ALLOWED[action] || [];
  return rolesAllowed.includes(role);
}