import { UserRole } from '../types';

export function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

export function formatShortDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatNumber(n: number): string {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(n);
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function normalizeRole(role?: string | null): UserRole {
  const raw = String(role ?? '').trim().toUpperCase();
  if (raw === 'ADMIN') return 'ADMIN';
  if (raw === 'TEAM_LEADER' || raw === 'LEADER') return 'TEAM_LEADER';
  return 'DEVELOPER';
}

export function getRoleLabel(role: string): string {
  const normalized = normalizeRole(role);
  switch (normalized) {
    case 'ADMIN':
      return 'Administrator';
    case 'TEAM_LEADER':
      return 'Team Leader';
    default:
      return 'Developer';
  }
}

export function getDashboardPathForRole(role?: string | null): string {
  const normalized = normalizeRole(role);
  if (normalized === 'ADMIN') return '/admin';
  if (normalized === 'TEAM_LEADER') return '/leader';
  return '/dashboard';
}

export function getLanguageColor(language: string): string {
  const map: Record<string, string> = {
    TypeScript: '#2563EB',
    JavaScript: '#D97706',
    Python: '#0284C7',
    Java: '#EA580C',
    Go: '#0D9488',
    SQL: '#7C3AED',
    Rust: '#E11D48',
    Bash: '#475569',
    CSS: '#8B5CF6',
    Dockerfile: '#0284C7',
    Kubernetes: '#4F46E5',
    'C#': '#9333EA',
  };
  return map[language] || '#3B82F6';
}
