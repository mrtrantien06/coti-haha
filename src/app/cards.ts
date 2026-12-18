import { useSyncExternalStore } from 'react';
import { createSrsCard, getDueCards, loadCards, reviewCard, saveCards } from '../lib/srs';
import type { NewFlashcardInput, SrsCard } from '../types/learning';

/**
 * Flashcards keep the storage keys of lib/srs.ts:
 * - Guest (`accountId === null`): `'kotobridge.srs.cards.v1'`
 * - Signed-in (`accountId !== null`): `'kotobridge.account.${accountId}.cards.v1'`
 * When switching to a brand-new account that has no stored deck yet, any custom or
 * reviewed cards from the guest session are losslessly merged into the new account.
 */
let accountId: string | null = null;
let cards: SrsCard[] = typeof localStorage === 'undefined' ? [] : loadCards(accountId);
const listeners = new Set<() => void>();

function accountCardsStorageKey(id: string): string {
  return `kotobridge.account.${id}.cards.v1`;
}

export function mergeCardDecks(baseDeck: SrsCard[], incomingDeck: SrsCard[]): SrsCard[] {
  const byFront = new Map<string, SrsCard>();
  const order: string[] = [];

  for (const card of baseDeck) {
    const key = card.front.trim().toLowerCase();
    if (!key) continue;
    byFront.set(key, card);
    order.push(key);
  }

  const customAdditions: SrsCard[] = [];

  for (const inc of incomingDeck) {
    const key = inc.front.trim().toLowerCase();
    if (!key) continue;
    const existing = byFront.get(key);
    if (!existing) {
      byFront.set(key, inc);
      customAdditions.push(inc);
    } else {
      const incBetter =
        inc.repetitions > existing.repetitions ||
        (inc.repetitions === existing.repetitions && inc.nextReview > existing.nextReview) ||
        (!inc.id.startsWith('starter-') && existing.id.startsWith('starter-'));
      if (incBetter) {
        byFront.set(key, inc);
      }
    }
  }

  return [
    ...customAdditions,
    ...order.map((k) => byFront.get(k)!).filter(Boolean),
  ];
}

function commit(next: SrsCard[]) {
  cards = next;
  saveCards(next, accountId);
  listeners.forEach((l) => l());
}

export function getCardAccount(): string | null {
  return accountId;
}

export function setCardAccount(id: string | null) {
  const cleanId = id && id.trim() ? id.trim() : null;

  if (cleanId !== null && typeof localStorage !== 'undefined') {
    let hasExistingDeck = false;
    try {
      hasExistingDeck = localStorage.getItem(accountCardsStorageKey(cleanId)) !== null;
    } catch {
      hasExistingDeck = false;
    }

    if (!hasExistingDeck) {
      const guestDeck = loadCards(null);
      const seededAccountDeck = loadCards(cleanId);
      const merged = mergeCardDecks(seededAccountDeck, guestDeck);
      accountId = cleanId;
      cards = merged;
      saveCards(merged, cleanId);
      listeners.forEach((l) => l());
      return;
    }
  }

  accountId = cleanId;
  cards = typeof localStorage === 'undefined' ? [] : loadCards(cleanId);
  listeners.forEach((l) => l());
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const get = () => cards;

export const getCardsSnapshot = () => cards;
export const replaceCards = (next: SrsCard[]) => {
  if (!Array.isArray(next)) return;
  commit(next);
};

export const useCards = () => useSyncExternalStore(subscribe, get, get);
export const dueCount = (list: SrsCard[]) => getDueCards(list).length;

/** Adds a card unless one with the same front already exists. Returns false on duplicate. */
export function addCard(input: NewFlashcardInput): boolean {
  const key = input.front.trim().toLowerCase();
  if (!key) return false;
  if (cards.some((c) => c.front.trim().toLowerCase() === key)) return false;
  commit([createSrsCard(input), ...cards]);
  return true;
}

export function gradeCard(id: string, quality: 0 | 2 | 3 | 5) {
  commit(cards.map((c) => (c.id === id ? reviewCard(c, quality) : c)));
}

export function removeCard(id: string) {
  commit(cards.filter((c) => c.id !== id));
}
