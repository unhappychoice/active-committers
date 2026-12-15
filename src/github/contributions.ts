import { userKey, type Counts } from '../types.js';
import { weekRange } from '../weeks.js';
import { graphql } from './client.js';

export type WeekRequest = { login: string; weeks: string[] };
export type WeekResults = Map<string, Record<string, Counts> | null>;

export const fetchWeeks = async (requests: WeekRequest[], now: Date): Promise<WeekResults> =>
  parse(await graphql<Record<string, UserNode | null>>(buildQuery(requests, now)), requests);

type CollectionNode = {
  totalCommitContributions: number;
  restrictedContributionsCount: number;
  contributionCalendar: { totalContributions: number };
};
type UserNode = Record<string, CollectionNode>;

const FRAGMENT = `fragment C on ContributionsCollection {
  totalCommitContributions restrictedContributionsCount contributionCalendar { totalContributions }
}`;

const buildQuery = (requests: WeekRequest[], now: Date): string =>
  `{\n${requests.map((request, i) => userField(request, i, now)).join('\n')}\n}\n${FRAGMENT}`;

const userField = ({ login, weeks }: WeekRequest, i: number, now: Date): string =>
  `u${i}: user(login: ${JSON.stringify(login)}) { ${weeks.map((week, j) => weekField(week, j, now)).join(' ')} }`;

const weekField = (week: string, j: number, now: Date): string => {
  const { from, to } = weekRange(week, now);
  return `w${j}: contributionsCollection(from: "${from}", to: "${to}") { ...C }`;
};

const parse = (data: Record<string, UserNode | null>, requests: WeekRequest[]): WeekResults =>
  new Map(
    requests.map(({ login, weeks }, i) => {
      const node = data[`u${i}`];
      return [userKey(login), node ? Object.fromEntries(weeks.map((week, j) => [week, toCounts(node[`w${j}`])])) : null];
    }),
  );

const toCounts = (collection: CollectionNode): Counts => {
  const all = collection.contributionCalendar.totalContributions;
  return [collection.totalCommitContributions, all - collection.restrictedContributionsCount, all];
};
