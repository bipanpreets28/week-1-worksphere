export const REQUIRED_EMAIL_DOMAIN = '@worksphere.io';

/**
 * Checks that an email has a single '@', non-empty local part, no spaces,
 * and ends strictly with '@worksphere.io'.
 */
export function isWorkspaceEmail(rawEmail) {
  if (!rawEmail || typeof rawEmail !== 'string') return false;
  const normalized = rawEmail.trim().toLowerCase();
  const atIndex = normalized.indexOf('@');
  return (
    atIndex > 0 &&
    !normalized.includes(' ') &&
    normalized.endsWith(REQUIRED_EMAIL_DOMAIN) &&
    normalized.indexOf('@', atIndex + 1) === -1 &&
    atIndex === normalized.length - REQUIRED_EMAIL_DOMAIN.length
  );
}
