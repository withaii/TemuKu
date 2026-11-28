'use client';

import { Suspense } from 'react';
import { NAV_ACCENT_TEXT, useNavItems, type NavItem } from '@/components/shell/useNavItems';

// Navigasi bawah mobile-first. Digantikan sidebar mulai layar 1024px.
export default function BottomNav() {
  return (
    <Suspense fallback={<BottomNavBar items={[]} />}>
      <BottomNavWithRoute />
    </Suspense>
  );
}

function BottomNavWithRoute() {
  const items = useNavItems();
  return <BottomNavBar items={items} />;
}

function BottomNavBar({ items }: { items: NavItem[] }) {
  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed bottom-0 sm:bottom-4 left-1/2 -translate-x-1/2 w-full max-w-md bg-[#FFFBF2] border-t-2 border-[#1E1E1E] px-3 py-2 flex items-center justify-around z-40 sm:rounded-2xl sm:border-2 sm:shadow-[4px_4px_0_#1E1E1E] sm:mb-2"
    >
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <button
            key={item.key}
            type="button"
            onClick={item.go}
            aria-current={item.isActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center min-h-11 px-3 gap-0.5 rounded-xl transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1E1E] ${
              item.isActive ? 'text-[#1E1E1E]' : 'text-slate-500 hover:text-[#1E1E1E]'
            }`}
          >
            <div
              className={`p-1.5 rounded-lg transition-all ${
                item.isActive
                  ? 'bg-[#FFE58F] border-2 border-[#1E1E1E] shadow-[2px_2px_0_#1E1E1E]'
                  : ''
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <span
              className={`text-[10px] font-black uppercase tracking-tighter leading-none ${
                item.isActive ? NAV_ACCENT_TEXT : ''
              }`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
