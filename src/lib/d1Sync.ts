import type { LearnerProgress, SrsCard } from '../types/learning';

export interface D1StatusInfo {
  d1Bound: boolean;
  projectIdPinned: boolean;
  reachable: boolean;
}

export interface D1PullResult {
  d1Bound: boolean;
  exists: boolean;
  cards?: SrsCard[];
  progress?: LearnerProgress;
  updatedAt?: number;
}

export async function checkD1Status(): Promise<D1StatusInfo> {
  try {
    const res = await fetch('/api/sync/status', {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) {
      return { d1Bound: false, projectIdPinned: false, reachable: false };
    }
    const data = (await res.json()) as { d1Bound?: boolean; projectIdPinned?: boolean };
    return {
      d1Bound: Boolean(data.d1Bound),
      projectIdPinned: Boolean(data.projectIdPinned),
      reachable: true,
    };
  } catch {
    return { d1Bound: false, projectIdPinned: false, reachable: false };
  }
}

export async function pullStateFromD1(idToken: string): Promise<D1PullResult> {
  const res = await fetch('/api/sync', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    cache: 'no-store',
  });

  if (res.status === 503) {
    return { d1Bound: false, exists: false };
  }
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || `Không tải được dữ liệu Cloudflare D1 (HTTP ${res.status}).`);
  }

  const data = (await res.json()) as D1PullResult;
  return {
    d1Bound: Boolean(data.d1Bound),
    exists: Boolean(data.exists),
    cards: Array.isArray(data.cards) ? data.cards : undefined,
    progress: data.progress,
    updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : undefined,
  };
}

export async function pushStateToD1(
  idToken: string,
  cards: SrsCard[],
  progress: LearnerProgress
): Promise<{ ok: boolean; d1Bound: boolean; updatedAt?: number }> {
  const res = await fetch('/api/sync', {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ cards, progress }),
  });

  if (res.status === 503) {
    return { ok: false, d1Bound: false };
  }
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || `Không lưu được lên Cloudflare D1 (HTTP ${res.status}).`);
  }

  const data = (await res.json()) as { ok?: boolean; updatedAt?: number };
  return {
    ok: Boolean(data.ok),
    d1Bound: true,
    updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : Date.now(),
  };
}

/**
 * Lossless merge between local browser state and Cloudflare D1 cloud state
 * so studying on both phone and PC never overwrites or loses progress.
 */
export function mergeLearningStates(
  local: { cards: SrsCard[]; progress: LearnerProgress },
  cloud: { cards: SrsCard[]; progress: LearnerProgress }
): { cards: SrsCard[]; progress: LearnerProgress } {
  const cardByKey = new Map<string, SrsCard>();

  for (const c of cloud.cards) {
    cardByKey.set(c.front.trim().toLowerCase(), c);
  }
  for (const localCard of local.cards) {
    const key = localCard.front.trim().toLowerCase();
    const existing = cardByKey.get(key);
    if (!existing) {
      cardByKey.set(key, localCard);
    } else {
      // Keep whichever version has been reviewed more / scheduled further ahead
      const localScore = localCard.repetitions * 10 + (localCard.nextReview > existing.nextReview ? 1 : 0);
      const cloudScore = existing.repetitions * 10 + (existing.nextReview >= localCard.nextReview ? 1 : 0);
      if (localScore > cloudScore) {
        cardByKey.set(key, localCard);
      }
    }
  }

  const union = (a: string[], b: string[]) => Array.from(new Set([...a, ...b]));
  const latestDate =
    local.progress.lastStudyDate >= cloud.progress.lastStudyDate
      ? local.progress.lastStudyDate
      : cloud.progress.lastStudyDate;

  return {
    cards: Array.from(cardByKey.values()).sort((a, b) => b.createdAt - a.createdAt),
    progress: {
      streakDays: Math.max(local.progress.streakDays, cloud.progress.streakDays),
      lastStudyDate: latestDate,
      masteredKana: union(local.progress.masteredKana, cloud.progress.masteredKana),
      completedEnLessons: union(
        local.progress.completedEnLessons,
        cloud.progress.completedEnLessons
      ),
      completedJpLessons: union(
        local.progress.completedJpLessons,
        cloud.progress.completedJpLessons
      ),
      completedTraps: union(local.progress.completedTraps, cloud.progress.completedTraps),
      dailyMinutes: Math.max(local.progress.dailyMinutes, cloud.progress.dailyMinutes),
      totalReviews: Math.max(local.progress.totalReviews, cloud.progress.totalReviews),
    },
  };
}
