// ==========================================
// MODUL STRUKTUR DATA: TREE (HIERARKI KATEGORI)
// ==========================================

export interface TreeNodeData {
  id: string;
  label: string;
}

/**
 * Node pada General Tree (setiap node dapat memiliki banyak child).
 */
export class TreeNode<T> {
  public value: T;
  public children: TreeNode<T>[] = [];

  constructor(value: T) {
    this.value = value;
  }

  addChild(child: TreeNode<T>): TreeNode<T> {
    this.children.push(child);
    return child;
  }
}

/**
 * Membangun Tree hierarki kategori barang kampus (Root -> Grup -> Sub-kategori).
 */
export function buildCategoryTree(): TreeNode<TreeNodeData> {
  const root = new TreeNode<TreeNodeData>({ id: 'root', label: 'Semua' });

  const dokumen = root.addChild(
    new TreeNode({ id: 'dokumen', label: 'Dokumen & Identitas' })
  );
  dokumen.addChild(new TreeNode({ id: 'Identitas/KTM', label: 'Identitas/KTM' }));
  dokumen.addChild(new TreeNode({ id: 'Dompet', label: 'Dompet' }));

  const perangkat = root.addChild(
    new TreeNode({ id: 'perangkat', label: 'Perangkat & Akses' })
  );
  perangkat.addChild(new TreeNode({ id: 'Elektronik', label: 'Elektronik' }));
  perangkat.addChild(new TreeNode({ id: 'Kunci', label: 'Kunci' }));

  root.addChild(new TreeNode({ id: 'Lainnya', label: 'Lainnya' }));

  return root;
}

/**
 * Traversal Depth-First Search (DFS) untuk mengambil seluruh leaf kategori dari Tree.
 */
export function collectLeafCategoriesDFS(node: TreeNode<TreeNodeData>): string[] {
  if (node.children.length === 0) {
    return node.value.id === 'root' ? [] : [node.value.label];
  }

  const leaves: string[] = [];
  for (const child of node.children) {
    leaves.push(...collectLeafCategoriesDFS(child));
  }
  return leaves;
}
