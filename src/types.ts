export type Counts = [commits: number, publicContributions: number, allContributions: number];

export type Tab = { key: 'commits' | 'public' | 'all'; index: 0 | 1 | 2; suffix: string; label: string };

export const TABS: Tab[] = [
  { key: 'commits', index: 0, suffix: '', label: 'Public commits' },
  { key: 'public', index: 1, suffix: '_public', label: 'Public contributions' },
  { key: 'all', index: 2, suffix: '_private', label: 'All contributions' },
];

export type UserRecord = {
  login: string;
  name: string | null;
  avatarUrl: string;
  followers: number;
  refreshedOn: string | null;
  weeks: Record<string, Counts>;
};

export type LocationRecord = { discoveredOn: string; logins: string[]; seen?: string[] };

export type Store = {
  users: Map<string, UserRecord>;
  locations: Record<string, LocationRecord>;
};

export const userKey = (login: string): string => login.toLowerCase();
