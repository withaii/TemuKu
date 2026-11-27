// ==========================================
// MODUL STRUKTUR DATA: GRAPH (PETA LOKASI KAMPUS)
// ==========================================

export interface GraphEdge {
  to: string;
  distanceMeters: number;
}

export interface ShortestPathResult {
  path: string[];
  totalDistanceMeters: number;
}

/**
 * Undirected Weighted Graph menggunakan Adjacency List
 * untuk memetakan keterhubungan antar gedung dan Pos Satpam kampus.
 */
export class CampusGraph {
  private adjacencyList = new Map<string, GraphEdge[]>();

  addVertex(name: string): void {
    if (!this.adjacencyList.has(name)) {
      this.adjacencyList.set(name, []);
    }
  }

  addEdge(from: string, to: string, distanceMeters: number): void {
    this.addVertex(from);
    this.addVertex(to);
    this.adjacencyList.get(from)!.push({ to, distanceMeters });
    this.adjacencyList.get(to)!.push({ to: from, distanceMeters });
  }

  getNeighbors(location: string): GraphEdge[] {
    return this.adjacencyList.get(location) ?? [];
  }

  /**
   * Algoritma Dijkstra untuk mencari rute terpendek dari lokasi asal
   * menuju salah satu Pos Satpam terdekat.
   */
  findNearestTarget(start: string, targets: string[]): ShortestPathResult | null {
    if (!this.adjacencyList.has(start) || targets.length === 0) return null;

    const targetSet = new Set(targets);
    const distances = new Map<string, number>();
    const previous = new Map<string, string | null>();
    const unvisited = new Set<string>(this.adjacencyList.keys());

    for (const vertex of unvisited) {
      distances.set(vertex, Infinity);
      previous.set(vertex, null);
    }
    distances.set(start, 0);

    while (unvisited.size > 0) {
      let current: string | null = null;
      let minDistance = Infinity;

      for (const vertex of unvisited) {
        const dist = distances.get(vertex) ?? Infinity;
        if (dist < minDistance) {
          minDistance = dist;
          current = vertex;
        }
      }

      if (current === null || minDistance === Infinity) break;

      if (targetSet.has(current)) {
        const path: string[] = [];
        let step: string | null = current;
        while (step !== null) {
          path.unshift(step);
          step = previous.get(step) ?? null;
        }
        return { path, totalDistanceMeters: minDistance };
      }

      unvisited.delete(current);

      for (const edge of this.getNeighbors(current)) {
        if (!unvisited.has(edge.to)) continue;
        const alt = minDistance + edge.distanceMeters;
        if (alt < (distances.get(edge.to) ?? Infinity)) {
          distances.set(edge.to, alt);
          previous.set(edge.to, current);
        }
      }
    }

    return null;
  }
}

/**
 * Membangun Graph lokasi kampus dan Pos Satpam sesuai data master kampus.
 */
export function buildCampusLocationGraph(): CampusGraph {
  const graph = new CampusGraph();

  graph.addEdge('Gedung A', 'Pos Satpam Gedung A', 30);
  graph.addEdge('Gedung A', 'Perpustakaan', 80);
  graph.addEdge('Gedung A', 'Lab Komputer', 60);
  graph.addEdge('Perpustakaan', 'Pos Perpustakaan', 25);
  graph.addEdge('Perpustakaan', 'Kantin', 70);
  graph.addEdge('Kantin', 'Masjid', 90);
  graph.addEdge('Kantin', 'Pos Utama Gerbang Depan', 120);
  graph.addEdge('Masjid', 'Pos Utama Gerbang Depan', 100);
  graph.addEdge('Lab Komputer', 'Parkiran', 110);
  graph.addEdge('Parkiran', 'Pos Satpam Parkiran Belakang', 35);
  graph.addEdge('Parkiran', 'Pos Utama Gerbang Depan', 150);

  return graph;
}
