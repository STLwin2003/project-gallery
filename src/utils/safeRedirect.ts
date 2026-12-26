/**
 * Ensures redirect targets from query params (?next=...) are safe internal paths.
 * Blocks protocol-relative URLs (//evil.com) and external origins.
 */
export function getSafeRedirectPath(nextParam: string | null | undefined, fallback = '/'): string {
  if (!nextParam) return fallback;
  const trimmed = nextParam.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('://')) {
    return fallback;
  }
  return trimmed;
}
