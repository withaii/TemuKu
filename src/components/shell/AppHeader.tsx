'use client';

import { useRouter } from 'next/navigation';
import { LogIn, LogOut, Settings, Shield } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import NotificationBell from '@/components/ui/NotificationBell';

// Header aplikasi kampus (mobile): brand, notifikasi, pengaturan, dan keluar.
export default function AppHeader() {
  const router = useRouter();
  const { currentUser, logout } = useApp();

  return (
    <header className="lg:hidden bg-[#FFFBF2] px-4 py-3 border-b-2 border-[#1E1E1E] sticky top-0 z-30">
      <div className="flex items-center justify-between gap-2 min-w-0">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="flex items-center gap-2 min-h-11 text-left transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1E1E] rounded-xl min-w-0 shrink"
        >
          <div className="w-8 h-8 rounded-xl bg-[#FFE58F] border-2 border-[#1E1E1E] shadow-[2px_2px_0_#1E1E1E] flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4 text-[#1E1E1E]" />
          </div>
          <div className="min-w-0">
            <h1 className="font-black text-sm tracking-tight leading-none text-[#1E1E1E] uppercase truncate">
              TemuKu
            </h1>
            <p className="text-[10px] font-bold text-[#1E1E1E] mt-0.5 tracking-wider uppercase truncate">
              Portal Kampus
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <NotificationBell />
          {!currentUser ? (
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="min-h-11 bg-[#FFE58F] hover:bg-[#FFD666] text-[#1E1E1E] font-black text-xs px-4 rounded-xl neo-btn flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1E1E]"
            >
              <LogIn className="w-3.5 h-3.5" />
              Masuk
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <div className="text-right hidden sm:block mr-1">
                <p className="text-[11px] font-black leading-tight truncate max-w-[100px] text-[#1E1E1E]">
                  {currentUser.name.split(' ')[0]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => router.push('/akun/pengaturan')}
                title="Pengaturan Akun"
                aria-label="Pengaturan Akun"
                className="w-11 h-11 rounded-xl bg-[#CFE8FF] hover:bg-[#B8DCFF] text-[#1E1E1E] neo-btn flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1E1E]"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={logout}
                title="Keluar dari Akun"
                aria-label="Keluar dari akun"
                className="w-11 h-11 rounded-xl bg-[#FFC9C9] hover:bg-[#FFB3B3] text-[#1E1E1E] neo-btn flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1E1E]"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
