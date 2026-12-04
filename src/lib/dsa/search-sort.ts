// ==========================================
// MODUL ALGORITMA: SEARCHING & SORTING
// ==========================================

import type { Item } from '@/types';
import { normalizeText, stringSimilarity, tokenizeText } from './string-utils';

export type ItemSortMode = 'TERBARU' | 'TERLAMA' | 'JUDUL_AZ' | 'JUDUL_ZA';

/**
 * Linear Search dengan skor relevansi berbasis Fungsi String.
 * Mengembalikan daftar barang yang cocok beserta urutan relevansi terbaik.
 */
export function linearSearchItems(items: Item[], rawQuery: string): Item[] {
  const query = normalizeText(rawQuery);
  if (!query) return items;

  const queryTokens = tokenizeText(query);
  const scored: Array<{ item: Item; score: number }> = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const titleNorm = normalizeText(item.title);
    const haystack = normalizeText(
      `${item.title} ${item.description} ${item.location} ${item.category}`
    );

    let score = 0;
    if (titleNorm.includes(query)) score += 5;
    if (haystack.includes(query)) score += 3;

    for (const token of queryTokens) {
      if (haystack.includes(token)) {
        score += 2;
      } else if (stringSimilarity(item.title, token) >= 0.55) {
        score += 1;
      }
    }

    if (score > 0) {
      scored.push({ item, score });
    }
  }

  return mergeSortByComparator(scored, (a, b) => b.score - a.score).map(
    (entry) => entry.item
  );
}

/**
 * Binary Search untuk mencari Item berdasarkan `id` pada array yang sudah terurut naik.
 */
export function binarySearchItemById(sortedItems: Item[], targetId: string): Item | null {
  let low = 0;
  let high = sortedItems.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midId = sortedItems[mid].id;

    if (midId === targetId) return sortedItems[mid];
    if (midId < targetId) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return null;
}

/**
 * Implementasi Merge Sort (O(n log n)) generik yang stabil.
 */
export function mergeSortByComparator<T>(
  array: T[],
  compare: (a: T, b: T) => number
): T[] {
  if (array.length <= 1) return [...array];

  const mid = Math.floor(array.length / 2);
  const left = mergeSortByComparator(array.slice(0, mid), compare);
  const right = mergeSortByComparator(array.slice(mid), compare);

  return mergeArrays(left, right, compare);
}

function mergeArrays<T>(
  left: T[],
  right: T[],
  compare: (a: T, b: T) => number
): T[] {
  const result: T[] = [];
  let i = 0;
  let j = 0;

  while (i < left.length && j < right.length) {
    if (compare(left[i], right[j]) <= 0) {
      result.push(left[i]);
      i++;
    } else {
      result.push(right[j]);
      j++;
    }
  }

  while (i < left.length) {
    result.push(left[i]);
    i++;
  }

  while (j < right.length) {
    result.push(right[j]);
    j++;
  }

  return result;
}

function getItemTimestampMs(item: Item): number {
  const incidentMs = Date.parse(item.date);
  if (!Number.isNaN(incidentMs)) {
    return incidentMs;
  }
  const createdMs = Date.parse(item.createdAtIso);
  return Number.isNaN(createdMs) ? 0 : createdMs;
}

/**
 * Mengurutkan daftar barang menggunakan Merge Sort sesuai mode pengurutan.
 */
export function sortItems(items: Item[], mode: ItemSortMode): Item[] {
  return mergeSortByComparator(items, (a, b) => {
    switch (mode) {
      case 'TERLAMA':
        return getItemTimestampMs(a) - getItemTimestampMs(b);
      case 'JUDUL_AZ':
        return a.title.localeCompare(b.title, 'id');
      case 'JUDUL_ZA':
        return b.title.localeCompare(a.title, 'id');
      case 'TERBARU':
      default:
        return getItemTimestampMs(b) - getItemTimestampMs(a);
    }
  });
}
