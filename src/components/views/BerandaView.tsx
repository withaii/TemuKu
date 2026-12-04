'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Clock,
  CloudOff,
  CreditCard,
  Eye,
  EyeOff,
  Key,
  Loader2,
  Lock,
  MapPin,
  MoreHorizontal,
  Package,
  PackageCheck,
  PackagePlus,
  PackageSearch,
  Plus,
  RotateCcw,
  Search,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import ItemVisualIllustration from '@/components/ui/ItemVisualIllustration';
import PwaInstallCard from '@/components/pwa/PwaInstallCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { isItemArchived } from '@/lib/supabase/queries';
import { SECURITY_POST_OPTIONS } from '@/lib/campus';
import {
  buildCampusLocationGraph,
  linearSearchItems,
  sortItems,
  type ItemSortMode,
} from '@/lib/dsa';
import type { Item } from '@/types';

function formatIncidentDate(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return dateStr;
  }
  return parsed.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Beranda: pencarian & filter daftar barang ditemukan/hilang.
export default function BerandaView() {
  const router = useRouter();
  const {
    currentUser,
    items,
    dataLoading,
    dataError,
    refreshData,
    locations,
    categories,
    feedType,
    setFeedType,
    setItemSensitivity,
    feedSearch: searchQuery,
    setFeedSearch: setSearchQuery,
    openLoginGate,
  } = useApp();

  const [selectedLocation, setSelectedLocation] = useState('Semua');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [sortMode, setSortMode] = useState<ItemSortMode>('TERBARU');
  const [sensitivityPendingId, setSensitivityPendingId] = useState<string | null>(null);

  const campusGraph = useMemo(() => buildCampusLocationGraph(), []);

  const nearestPostInfo = useMemo(() => {
    if (selectedLocation === 'Semua') return null;
    return campusGraph.findNearestTarget(selectedLocation, [...SECURITY_POST_OPTIONS]);
  }, [campusGraph, selectedLocation]);

  const activeItems = useMemo<Item[]>(
    () => items.filter((item) => !isItemArchived(item)),
    [items]
  );

  const isSearching = searchQuery.trim().length > 0;

  const filteredItems = useMemo<Item[]>(() => {
    if (searchQuery.trim().length > 0) {
      return linearSearchItems(activeItems, searchQuery);
    }

    const filtered = activeItems.filter((item) => {
      const matchesType = item.type === feedType;
      const matchesLoc = selectedLocation === 'Semua' || item.location === selectedLocation;
      const matchesCat = selectedCategory === 'Semua' || item.category === selectedCategory;
      return matchesType && matchesLoc && matchesCat;
    });

    return sortItems(filtered, sortMode);
  }, [activeItems, feedType, selectedLocation, selectedCategory, searchQuery, sortMode]);

  const canModerateSensitivity =
    currentUser?.role === 'SATPAM' || currentUser?.role === 'SUPERADMIN';

  const navigateToReport = () => {
    if (!currentUser) {
      openLoginGate('Masuk dengan akun kampus untuk melapor barang.', {
        redirectPath: '/lapor',
      });
    } else {
      router.push('/lapor');
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Identitas/KTM':
        return <CreditCard className="w-5 h-5" />;
      case 'Elektronik':
        return <Smartphone className="w-5 h-5" />;
      case 'Kunci':
        return <Key className="w-5 h-5" />;
      case 'Dompet':
        return <Wallet className="w-5 h-5" />;
      default:
        return <MoreHorizontal className="w-5 h-5" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FFFBF2] lg:bg-transparent">
      {/* Pencarian mobile */}
      <div className="sticky top-0 z-20 bg-[#FFFBF2] px-4 py-3 border-b-2 border-[#1E1E1E] lg:hidden">
        <div className="relative group">
          <Search className="w-4 h-4 text-[#1E1E1E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari barang..."
            aria-label="Cari barang hilang atau temuan"
            className="w-full min-h-11 pl-10 pr-12 py-2.5 bg-white neo-input rounded-xl text-sm font-semibold text-[#1E1E1E] placeholder:text-slate-500 focus:outline-none focus:bg-[#FFFDF7] transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-11 min-w-11 inline-flex items-center justify-center text-[#1E1E1E] rounded-xl hover:bg-[#FFE58F] focus-visible:outline-2 focus-visible:outline-[#1E1E1E]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-8">
        {!isSearching && (
          <>
            {/* Hero Section */}
            <div className="px-4 py-3">
              <div className="relative rounded-2xl overflow-hidden bg-[#FFE58F] p-5 neo-card flex items-center justify-between">
                <div className="relative z-10 space-y-2.5 max-w-[75%]">
                  <h2 className="text-base font-black text-[#1E1E1E] leading-tight">
                    Temukan atau laporkan barang kampus
                  </h2>
                  <button
                    type="button"
                    onClick={navigateToReport}
                    className="min-h-11 bg-white hover:bg-[#FFFDF7] text-[#1E1E1E] text-xs font-black px-4 py-2.5 rounded-xl neo-btn inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1E1E]"
                  >
                    <PackagePlus className="w-4 h-4" />
                    Lapor
                  </button>
                </div>
                <div className="w-16 h-16 shrink-0 rounded-2xl bg-white border-2 border-[#1E1E1E] shadow-[3px_3px_0_#1E1E1E] flex items-center justify-center" aria-hidden="true">
                  <PackageCheck className="w-9 h-9 text-[#1E1E1E]" />
                </div>
              </div>
            </div>

            <PwaInstallCard />

            {/* Navigasi Kategori */}
            <div className="px-4 py-2">
              <div className="flex items-start justify-between mb-2 px-1">
                <h3 className="text-xs font-black text-[#1E1E1E] tracking-tight uppercase">Kategori</h3>
              </div>
              <div className="flex gap-3.5 overflow-x-auto no-scrollbar py-2 px-0.5">
                {['Semua', ...categories].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className="flex flex-col items-center gap-2 min-w-[64px] min-h-11 transition active:scale-95 focus-visible:outline-2 focus-visible:outline-[#1E1E1E] rounded-2xl"
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 border-[#1E1E1E] transition ${
                        selectedCategory === cat
                          ? 'bg-[#FFE58F] text-[#1E1E1E] shadow-[3px_3px_0_#1E1E1E]'
                          : 'bg-white text-[#1E1E1E] hover:bg-[#FFF5D6]'
                      }`}
                    >
                      {cat === 'Semua' ? <Package className="w-6 h-6" /> : getCategoryIcon(cat)}
                    </div>
                    <span
                      className={`text-[11px] font-extrabold text-center leading-tight ${
                        selectedCategory === cat ? 'text-[#1E1E1E] underline decoration-2 underline-offset-4' : 'text-slate-700'
                      }`}
                    >
                      {cat === 'Identitas/KTM' ? 'Identitas' : cat}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Pemilih Jenis Laporan (Ditemukan / Hilang) */}
            <div className="px-4 py-4">
              <div className="grid grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => setFeedType('FOUND')}
                  className={`relative overflow-hidden p-4 min-h-11 rounded-2xl border-2 border-[#1E1E1E] transition-all text-left focus-visible:outline-2 focus-visible:outline-[#1E1E1E] ${
                    feedType === 'FOUND'
                      ? 'bg-[#B7F0D4] shadow-[4px_4px_0_#1E1E1E]'
                      : 'bg-white hover:bg-[#E7FAEE] shadow-[2px_2px_0_#1E1E1E]'
                  }`}
                >
                  <div className="flex flex-col items-start gap-1">
                    <div
                      className={`p-1.5 rounded-lg border-2 border-[#1E1E1E] ${
                        feedType === 'FOUND' ? 'bg-white text-[#1E1E1E]' : 'bg-[#B7F0D4] text-[#1E1E1E]'
                      }`}
                    >
                      <PackageCheck className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-black text-[#1E1E1E] mt-1">Ditemukan</span>
                    <span className="text-[11px] font-bold text-[#1E1E1E]/80">
                      {activeItems.filter((i) => i.type === 'FOUND').length} Item
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFeedType('LOST')}
                  className={`relative overflow-hidden p-4 min-h-11 rounded-2xl border-2 border-[#1E1E1E] transition-all text-left focus-visible:outline-2 focus-visible:outline-[#1E1E1E] ${
                    feedType === 'LOST'
                      ? 'bg-[#FFC9C9] shadow-[4px_4px_0_#1E1E1E]'
                      : 'bg-white hover:bg-[#FFE8E8] shadow-[2px_2px_0_#1E1E1E]'
                  }`}
                >
                  <div className="flex flex-col items-start gap-1">
                    <div
                      className={`p-1.5 rounded-lg border-2 border-[#1E1E1E] ${
                        feedType === 'LOST' ? 'bg-white text-[#1E1E1E]' : 'bg-[#FFC9C9] text-[#1E1E1E]'
                      }`}
                    >
                      <Search className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-black text-[#1E1E1E] mt-1">Hilang</span>
                    <span className="text-[11px] font-bold text-[#1E1E1E]/80">
                      {activeItems.filter((i) => i.type === 'LOST').length} Item
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Filter Lokasi Cepat Kampus */}
            <div className="px-4 py-2">
              <div className="flex items-center justify-between mb-1.5 px-0.5">
                <div className="flex items-center gap-1.5 text-xs font-black text-[#1E1E1E] uppercase">
                  <Building2 className="w-3.5 h-3.5 text-[#1E1E1E]" />
                  <span>Titik Lokasi Kampus</span>
                </div>
                {selectedLocation !== 'Semua' && (
                  <button
                    type="button"
                    onClick={() => setSelectedLocation('Semua')}
                    className="min-h-11 px-2 text-xs font-black text-[#1E1E1E] underline decoration-2 underline-offset-2 inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-[#1E1E1E] rounded-lg"
                  >
                    Reset Lokasi
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1.5 px-0.5">
                {['Semua', ...locations].map((loc) => {
                  const count =
                    loc === 'Semua'
                      ? activeItems.filter(
                          (i) =>
                            i.type === feedType &&
                            (selectedCategory === 'Semua' || i.category === selectedCategory)
                        ).length
                      : activeItems.filter(
                          (i) =>
                            i.type === feedType &&
                            (selectedCategory === 'Semua' || i.category === selectedCategory) &&
                            i.location === loc
                        ).length;

                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setSelectedLocation(loc)}
                      className={`min-h-11 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition border-2 border-[#1E1E1E] flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-[#1E1E1E] ${
                        selectedLocation === loc
                          ? 'bg-[#CFE8FF] text-[#1E1E1E] shadow-[3px_3px_0_#1E1E1E]'
                          : 'bg-white text-[#1E1E1E] hover:bg-[#EEF6FF]'
                      }`}
                    >
                      <span>{loc}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-black border border-[#1E1E1E] ${
                          selectedLocation === loc
                            ? 'bg-white text-[#1E1E1E]'
                            : 'bg-[#FFFBF2] text-[#1E1E1E]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
              {nearestPostInfo && (
                <div className="mt-2 px-3.5 py-2.5 rounded-xl bg-[#CFE8FF] border-2 border-[#1E1E1E] shadow-[3px_3px_0_#1E1E1E] text-[11px] text-[#1E1E1E] flex items-center justify-between gap-2">
                  <span>
                    Pos Satpam terdekat: <strong>{nearestPostInfo.path[nearestPostInfo.path.length - 1]}</strong>
                  </span>
                  <span className="font-black whitespace-nowrap bg-white px-2 py-0.5 rounded-lg border border-[#1E1E1E]">
                    ~{nearestPostInfo.totalDistanceMeters} m
                  </span>
                </div>
              )}
            </div>
          </>
        )}

        {/* Daftar Barang */}
        <div className="px-4 pt-4 pb-20 lg:pb-0">
          <div className="flex items-center justify-between gap-2 mb-4 px-1">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              {isSearching
                ? 'Hasil Pencarian'
                : feedType === 'FOUND'
                  ? 'Daftar Temuan'
                  : 'Daftar Kehilangan'}
            </h3>
            <div className="flex items-center gap-2">
              {!isSearching && (
                <select
                  aria-label="Urutkan barang"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as ItemSortMode)}
                  className="text-[11px] font-bold text-slate-700 bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="TERBARU">Terbaru</option>
                  <option value="TERLAMA">Terlama</option>
                  <option value="JUDUL_AZ">Judul A–Z</option>
                  <option value="JUDUL_ZA">Judul Z–A</option>
                </select>
              )}
              <span className="text-[11px] font-bold text-slate-700 bg-slate-200/70 px-2.5 py-0.5 rounded-full uppercase tracking-tighter">
                {filteredItems.length} Hasil
              </span>
            </div>
          </div>

          {dataError ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-rose-200 shadow-sm">
              <CloudOff className="w-10 h-10 text-rose-500 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-900">Gagal memuat laporan</p>
              <p className="text-xs text-slate-600 mt-1">
                Periksa koneksi internet Anda, lalu coba lagi.
              </p>
              <button
                type="button"
                onClick={() => void refreshData()}
                className="mt-4 min-h-11 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition active:scale-95 focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                Coba Lagi
              </button>
            </div>
          ) : dataLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden animate-pulse"
                >
                  <div className="aspect-square bg-slate-100" />
                  <div className="p-3.5 space-y-2">
                    <div className="h-2.5 w-14 bg-slate-100 rounded-full" />
                    <div className="h-3 w-full bg-slate-100 rounded-full" />
                    <div className="h-2.5 w-20 bg-slate-100 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-200 shadow-sm space-y-4 lg:rounded-2xl lg:border-2 lg:border-[#1E1E1E] lg:shadow-[4px_4px_0_#1E1E1E]">
              <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto shadow-inner lg:rounded-2xl lg:bg-[#CFE8FF] lg:text-[#1E1E1E] lg:border-2 lg:border-[#1E1E1E] lg:shadow-[3px_3px_0_#1E1E1E]">
                <PackageSearch className="w-8 h-8 stroke-[1.75]" />
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <h4 className="text-sm font-black text-slate-900">
                  {isSearching
                    ? `Hasil pencarian "${searchQuery.trim()}" tidak ditemukan`
                    : selectedLocation !== 'Semua' || selectedCategory !== 'Semua'
                      ? 'Tidak ada barang yang cocok dengan filter'
                      : 'Belum ada laporan barang yang terdaftar'}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {isSearching
                    ? 'Periksa kembali ejaan kata kunci atau coba gunakan istilah barang yang lebih umum.'
                    : selectedLocation !== 'Semua' || selectedCategory !== 'Semua'
                      ? 'Belum ada laporan barang di kategori atau titik lokasi ini. Coba pilih lokasi lain.'
                      : 'Jadilah yang pertama melaporkan barang temuan atau barang hilang di kampus.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                {(isSearching || selectedLocation !== 'Semua' || selectedCategory !== 'Semua') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedLocation('Semua');
                      setSelectedCategory('Semua');
                    }}
                    className="min-h-11 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition flex items-center gap-1.5 lg:bg-[#FFE58F] lg:hover:bg-[#FFD666] lg:text-[#1E1E1E] lg:font-black lg:border-2 lg:border-[#1E1E1E] lg:shadow-[3px_3px_0_#1E1E1E]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Semua Filter
                  </button>
                )}
                <button
                  type="button"
                  onClick={navigateToReport}
                  className="min-h-11 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Laporkan Barang
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredItems.map((item) => {
                const isCurrentlyBlurred = item.isSensitive && !canModerateSensitivity;

                return (
                  <div
                    key={item.id}
                    className="relative flex flex-col bg-white rounded-2xl neo-card hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#1E1E1E] transition-all duration-200 group overflow-hidden"
                  >
                    {/* Kontrol sensor publik khusus Admin/Satpam (saudara tombol kartu agar tidak nested button) */}
                    {canModerateSensitivity && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (sensitivityPendingId) return;
                          setSensitivityPendingId(item.id);
                          await setItemSensitivity(item.id, !item.isSensitive);
                          setSensitivityPendingId(null);
                        }}
                        disabled={sensitivityPendingId !== null}
                        aria-label={
                          item.isSensitive
                            ? `Buka sensor ${item.title}`
                            : `Sensor ${item.title}`
                        }
                        title={
                          item.isSensitive
                            ? 'Buka sensor agar foto tampil ke publik'
                            : 'Sensor foto agar tidak tampil ke publik'
                        }
                        className="absolute top-2 left-2 z-20 min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl bg-slate-900/85 text-white hover:bg-slate-900 disabled:opacity-60 transition focus-visible:outline-2 focus-visible:outline-white"
                      >
                        {sensitivityPendingId === item.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : item.isSensitive ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => router.push('/barang/' + item.id)}
                      className="flex flex-col flex-1 w-full text-left active:scale-[0.99] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700 rounded-3xl"
                    >
                      <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
                        {item.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.photoUrl}
                            alt={`Foto barang: ${item.title}`}
                            className={`absolute inset-0 w-full h-full object-cover transition-all duration-300 ${
                              isCurrentlyBlurred
                                ? 'blur-md scale-110 select-none'
                                : 'blur-0 scale-100 group-hover:scale-105'
                            }`}
                          />
                        ) : (
                          <ItemVisualIllustration
                            theme={item.visualTheme}
                            isBlurred={isCurrentlyBlurred}
                            category={item.category}
                          />
                        )}

                        <div className="absolute top-2 right-2 scale-90 origin-top-right">
                          <StatusBadge status={item.status} />
                        </div>

                        {isCurrentlyBlurred && (
                          <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-md flex flex-col items-center justify-center p-2 text-center z-10 pointer-events-none">
                            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 mb-1">
                              <Lock className="w-4 h-4" />
                            </div>
                            <span className="text-[10px] font-black text-white uppercase tracking-wider">
                              Disensor
                            </span>
                            <span className="text-[10px] text-slate-200 mt-0.5 font-medium">
                              Privasi Identitas
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-3.5 flex flex-col flex-1 w-full">
                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider truncate mb-1.5">
                          {item.category}
                        </span>

                        <h4 className="text-xs font-black text-slate-900 leading-tight line-clamp-2 group-hover:text-blue-700 transition-colors mb-2 min-h-8">
                          {item.title}
                        </h4>

                        <div className="mt-auto pt-2 space-y-2 border-t border-slate-100 w-full">
                          <div className="flex items-center gap-1 text-slate-600">
                            <MapPin className="w-3 h-3 text-blue-700 shrink-0" />
                            <span className="text-[11px] font-bold truncate">{item.location}</span>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600">
                              <Clock className="w-3 h-3 shrink-0" />
                              <span>{formatIncidentDate(item.date)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Button (FAB) Mobile */}
      <div className="fixed bottom-20 right-4 lg:hidden z-30">
        <button
          type="button"
          onClick={navigateToReport}
          className="min-h-11 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs px-4 py-3 rounded-2xl shadow-lg shadow-blue-500/30 flex items-center gap-2 border border-blue-500 transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          aria-label="Laporkan barang baru"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Lapor Barang</span>
        </button>
      </div>
    </div>
  );
}
