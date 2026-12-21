import { phoneKey } from "./key.ts";
import { nameMatches, nameTokens } from "./name.ts";

export interface DetailUser {
  id: string;
  created_at: string;
  names: string[];
}

export interface DetailSubscriber {
  user_id: string | null;
  phone: string | null;
  subscription_status: string | null;
  subscription_expires_at: string | null;
}

export interface LookupDetail {
  key: string;
  matched_by: "phone" | "name";
  created_at: string;
  lessons: number;
  subscriber_active: boolean;
}

interface BuildDetailsInput {
  phones: string[];
  names: string[];
  users: DetailUser[];
  subscribers: DetailSubscriber[];
  lessonCounts: ReadonlyMap<string, number>;
  adminIds: ReadonlySet<string>;
  now?: Date;
}

export function buildDetails({
  phones,
  names,
  users,
  subscribers,
  lessonCounts,
  adminIds,
  now = new Date(),
}: BuildDetailsInput): LookupDetail[] {
  const usersById = new Map(users.map((user) => [user.id, user]));
  const rowsByUser = new Map<string, DetailSubscriber[]>();
  for (const row of subscribers) {
    if (!row.user_id) continue;
    const rows = rowsByUser.get(row.user_id) ?? [];
    rows.push(row);
    rowsByUser.set(row.user_id, rows);
  }

  const statsFor = (userId: string) => {
    const user = usersById.get(userId);
    if (!user) return null;
    const subscriberActive = adminIds.has(userId) || (rowsByUser.get(userId) ?? []).some((row) =>
      row.subscription_status === "active" &&
      (!row.subscription_expires_at || new Date(row.subscription_expires_at) > now)
    );
    return {
      created_at: new Date(user.created_at).toISOString(),
      lessons: lessonCounts.get(userId) ?? 0,
      subscriber_active: subscriberActive,
    };
  };

  const details: LookupDetail[] = [];
  for (const input of phones) {
    const key = phoneKey(input);
    if (!key) continue;
    const matchingIds = new Set<string>();
    for (const row of subscribers) {
      if (row.user_id && usersById.has(row.user_id) && phoneKey(row.phone ?? "") === key) {
        matchingIds.add(row.user_id);
      }
    }
    const matches = [...matchingIds].map(statsFor).filter((stats) => stats !== null);
    if (matches.length === 0) continue;
    const oldest = matches.reduce((a, b) => Date.parse(a.created_at) <= Date.parse(b.created_at) ? a : b);
    details.push({
      key: input,
      matched_by: "phone",
      created_at: oldest.created_at,
      lessons: Math.max(...matches.map((match) => match.lessons)),
      subscriber_active: matches.some((match) => match.subscriber_active),
    });
  }

  for (const input of names) {
    const matchingUsers = users.filter((user) =>
      user.names.some((name) => nameMatches(input, nameTokens(name)))
    );
    if (matchingUsers.length !== 1) continue;
    const stats = statsFor(matchingUsers[0].id);
    if (!stats) continue;
    details.push({ key: input, matched_by: "name", ...stats });
  }

  return details;
}
