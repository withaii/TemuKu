// ==========================================
// MODUL STRUKTUR DATA: POINTER & LINKED LIST
// ==========================================

/**
 * Node pada Singly Linked List dengan pointer `next` ke node berikutnya.
 */
export class ListNode<T> {
  public value: T;
  public next: ListNode<T> | null = null;

  constructor(value: T) {
    this.value = value;
  }
}

/**
 * Implementasi Singly Linked List untuk menyimpan urutan riwayat/log secara dinamis.
 */
export class SinglyLinkedList<T> {
  private head: ListNode<T> | null = null;
  private tail: ListNode<T> | null = null;
  private count = 0;

  get size(): number {
    return this.count;
  }

  isEmpty(): boolean {
    return this.count === 0;
  }

  /**
   * Menambahkan node baru di awal list (O(1)).
   */
  prepend(value: T): void {
    const newNode = new ListNode(value);
    if (!this.head) {
      this.head = newNode;
      this.tail = newNode;
    } else {
      newNode.next = this.head;
      this.head = newNode;
    }
    this.count++;
  }

  /**
   * Menambahkan node baru di akhir list (O(1) dengan pointer tail).
   */
  append(value: T): void {
    const newNode = new ListNode(value);
    if (!this.tail) {
      this.head = newNode;
      this.tail = newNode;
    } else {
      this.tail.next = newNode;
      this.tail = newNode;
    }
    this.count++;
  }

  /**
   * Mengubah seluruh isi Linked List menjadi Array untuk ditampilkan di UI.
   */
  toArray(): T[] {
    const result: T[] = [];
    let current = this.head;
    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }
}
