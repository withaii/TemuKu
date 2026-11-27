// ==========================================
// MODUL STRUKTUR DATA: STACK (LIFO) & QUEUE (FIFO)
// ==========================================

/**
 * Struktur data Stack (Last-In, First-Out).
 * Cocok untuk riwayat pencarian terbaru atau fitur Undo.
 */
export class Stack<T> {
  private items: T[] = [];
  private readonly maxSize: number;

  constructor(initialItems: T[] = [], maxSize = 50) {
    this.maxSize = maxSize;
    for (const item of initialItems) {
      this.push(item);
    }
  }

  push(item: T): void {
    if (this.items.length >= this.maxSize) {
      this.items.shift();
    }
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  get size(): number {
    return this.items.length;
  }

  /**
   * Mengembalikan isi Stack dari elemen paling atas (terbaru) ke bawah.
   */
  toArrayTopFirst(): T[] {
    return [...this.items].reverse();
  }
}

/**
 * Struktur data Queue (First-In, First-Out).
 * Cocok untuk antrean verifikasi klaim & antrean pengaduan Satpam/Admin.
 */
export class Queue<T> {
  private items: T[] = [];

  constructor(initialItems: T[] = []) {
    this.items = [...initialItems];
  }

  enqueue(item: T): void {
    this.items.push(item);
  }

  dequeue(): T | undefined {
    return this.items.shift();
  }

  front(): T | undefined {
    return this.items[0];
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  get size(): number {
    return this.items.length;
  }

  toArray(): T[] {
    return [...this.items];
  }
}
