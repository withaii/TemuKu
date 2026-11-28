'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { LogIn, LogOut, Settings, Shield } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { NAV_ACCENT_TEXT, useNavItems } from '@/components/shell/useNavItems';

// Sidebar tetap untuk layar 1024px ke atas dengan warna Coal Smoke bergaya Neorealism.
export default function DesktopSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r-2 border-[#1E1E1E] bg-[#26282B] text-white lg:flex">
      <SidebarBrand />

      <Suspense fallback={<div className="flex-1" />}>
        <SidebarNav />
      </Suspense>

      <SidebarAccount />
    </aside>
  );
}

function SidebarBrand() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.push('/')}
      className="flex items-center gap-3 px-5 py-6 text-left border-b-2 border-[#1E1E1E] hover:bg-[#2F3236] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FFE58F]"
    >
      <div className="w-10 h-10 rounded-xl bg-[#FFE58F] border-2 border-[#1E1E1E] shadow-[3px_3px_0_#1E1E1E] flex items-center justify-center shrink-0">
        <Shield className="w-5 h-5 text-[#1E1E1E]" />
      </div>
      <div>
        <p className="font-black text-sm tracking-tight leading-none text-white uppercase">
          TemuKu
        </p>
        <p className="text-[10px] font-bold text-[#FFE58F] mt-1 tracking-wider uppercase">
          Portal Kampus
        </p>
      </div>
    </button>
  );
}

function SidebarNav() {
  const items = useNavItems();

  return (
    <nav className="flex-1 px-4 py-6 space-y-2" aria-label="Navigasi utama">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <button
            key={item.key}
            type="button"
            onClick={item.go}
            aria-current={item.isActive ? 'page' : undefined}
            className={`w-full min-h-11 flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-extrabold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE58F] ${
              item.isActive
                ? 'bg-[#FFE58F] text-[#1E1E1E] border-2 border-[#1E1E1E] shadow-[3px_3px_0_#1E1E1E]'
                : 'text-slate-200 border-2 border-transparent hover:bg-[#323539] hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

function SidebarAccount() {
  const router = useRouter();
  const { currentUser, logout } = useApp();

  if (!currentUser) {
    return (
      <div className="border-t-2 border-[#1E1E1E] p-4">
        <button
          type="button"
          onClick={() => router.push('/login')}
          className="w-full min-h-12 flex items-center justify-center gap-2 bg-[#FFE58F] hover:bg-[#FFD666] text-[#1E1E1E] font-black text-xs rounded-xl neo-btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <LogIn className="w-4 h-4" />
          Masuk
        </button>
      </div>
    );
  }

  return (
    <div className="border-t-2 border-[#1E1E1E] p-4 space-y-3">
      <div className="flex items-center gap-3 rounded-2xl bg-[#323539] p-3 border-2 border-[#1E1E1E] shadow-[3px_3px_0_#1E1E1E]">
        {currentUser.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={currentUser.avatarUrl}
            alt={`Foto profil ${currentUser.name}`}
            className="w-10 h-10 rounded-xl object-cover shrink-0 border-2 border-[#1E1E1E]"
          />
        ) : (
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-black shrink-0 border-2 border-[#1E1E1E] ${currentUser.avatarBg}`}
          >
            {currentUser.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-xs font-black text-white truncate">{currentUser.name}</p>
          <p className="text-[11px] font-bold text-[#B7F0D4] truncate mt-0.5">
            {currentUser.roleLabel}
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => router.push('/akun/pengaturan')}
          className="flex-1 min-h-11 flex items-center justify-center gap-1.5 text-xs font-extrabold text-[#1E1E1E] bg-[#CFE8FF] hover:bg-[#B8DCFF] rounded-xl neo-btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Settings className="w-3.5 h-3.5" />
          Pengaturan
        </button>
        <button
          type="button"
          onClick={logout}
          title="Keluar dari Akun"
          aria-label="Keluar dari akun"
          className="w-11 h-11 flex items-center justify-center rounded-xl bg-[#FFC9C9] hover:bg-[#FFB3B3] text-[#1E1E1E] neo-btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
