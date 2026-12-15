import type { Location } from '../locations.js';
import { graphql } from './client.js';

export type Candidate = {
  login: string;
  name: string | null;
  location: string | null;
  avatarUrl: string;
  followers: number;
};

export const searchCandidates = (location: Location, limit: number): Promise<Candidate[]> =>
  collectPages(searchQuery(location), limit, null, []);

const QUERY = `query ($q: String!, $first: Int!, $after: String) {
  search(type: USER, query: $q, first: $first, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes { ... on User { login name location avatarUrl followers { totalCount } } }
  }
}`;

type SearchNode = {
  login?: string;
  name: string | null;
  location: string | null;
  avatarUrl: string;
  followers: { totalCount: number };
};
type SearchPage = { search: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: SearchNode[] } };

const collectPages = async (
  q: string,
  limit: number,
  after: string | null,
  found: Candidate[],
): Promise<Candidate[]> => {
  const first = Math.min(100, limit - found.length);
  if (first <= 0) return found;
  const { search } = await graphql<SearchPage>(QUERY, { q, first, after });
  const next = [...found, ...search.nodes.filter(isUser).map(toCandidate)];
  return search.pageInfo.hasNextPage && search.nodes.length > 0
    ? collectPages(q, limit, search.pageInfo.endCursor, next)
    : next;
};

const searchQuery = (location: Location): string =>
  [...location.include.map((term) => `location:${quoted(term.replace(/\+/g, ' '))}`), 'sort:followers-desc'].join(' ');

const quoted = (term: string): string => (/[\s,]/.test(term) ? `"${term}"` : term);

const isUser = (node: SearchNode): node is SearchNode & { login: string } => typeof node.login === 'string';

const toCandidate = (node: SearchNode & { login: string }): Candidate => ({
  login: node.login,
  name: node.name,
  location: node.location,
  avatarUrl: node.avatarUrl,
  followers: node.followers.totalCount,
});
