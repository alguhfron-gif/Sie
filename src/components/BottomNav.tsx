import React from 'react';
import {
  Award,
  BarChart3,
  LayoutDashboard,
  Menu,
  Plus,
} from 'lucide-react';
import { ActiveTab, UserSession } from '../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentUser?: UserSession | null;
  onOpenMenu?: () => void;
  onQuickAdd?: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenMenu,
  onQuickAdd,
}) => {
  const isAdmin =
    currentUser?.category === 'admin' ||
    (currentUser?.role && currentUser.role.toUpperCase().includes('ADMIN'));
  const isPetugas =
    !isAdmin &&
    (currentUser?.category === 'petugas' ||
      (currentUser?.role && currentUser.role.toUpperCase().includes('PETUGAS')));

  const handleCenterAction = () => {
    if (onQuickAdd) {
      onQuickAdd();
    } else {
      setActiveTab('nominasi');
    }
  };

  if (isPetugas) {
    return (
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 print:hidden">
        <div className="bg-white/98 backdrop-blur-md border-t border-[rgba(36,33,28,0.1)] shadow-[0_-6px_24px_-8px_rgba(36,33,28,0.14)] px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-around max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setActiveTab('nominasi')}
              className="flex flex-col items-center justify-center py-1 px-4 text-[#8a7c4c] cursor-pointer"
            >
              <Award className="w-5 h-5" />
              <span className="text-[10px] font-bold mt-1 whitespace-nowrap">Nominasi</span>
            </button>
            <button
              type="button"
              onClick={handleCenterAction}
              aria-label="Tambah Nominasi"
              className="-mt-7 w-14 h-14 rounded-full bg-[linear-gradient(145deg,#9b8d5b_0%,#8a7c4c_45%,#675c37_100%)] border-4 border-white shadow-[0_8px_20px_-4px_rgba(103,92,55,0.55)] flex items-center justify-center text-white active:scale-95 transition-transform cursor-pointer relative overflow-hidden"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-2 top-1 h-4 rounded-full bg-white/25 blur-[1px] pointer-events-none"
              />
              <Plus className="w-6 h-6 relative z-10" strokeWidth={2.6} />
            </button>
            <button
              type="button"
              onClick={() => onOpenMenu?.()}
              className="flex flex-col items-center justify-center py-1 px-4 text-[#7c7b77] hover:text-[#24211c] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
              <span className="text-[10px] font-medium mt-1 whitespace-nowrap">Lainnya</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const leftItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Beranda', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'nominasi', label: 'Nominasi', icon: <Award className="w-5 h-5" /> },
  ];

  const rightItem: { id: ActiveTab; label: string; icon: React.ReactNode } = {
    id: 'laporan',
    label: 'Laporan',
    icon: <BarChart3 className="w-5 h-5" />,
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 print:hidden pointer-events-none">
      <div className="relative max-w-xl mx-auto pointer-events-auto">
        {/* Smooth Curved Dock Silhouette */}
        <svg
          aria-hidden="true"
          viewBox="0 0 390 74"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 w-full h-[74px] drop-shadow-[0_-6px_18px_rgba(36,33,28,0.09)] pointer-events-none"
        >
          <path
            d="M0,18 L134,18 C154,18 158,2 195,2 C232,2 236,18 256,18 L390,18 L390,74 L0,74 Z"
            fill="#ffffff"
          />
          <path
            d="M0,18 L134,18 C154,18 158,2 195,2 C232,2 236,18 256,18 L390,18"
            fill="none"
            stroke="rgba(36,33,28,0.1)"
            strokeWidth="1"
          />
        </svg>

        {/* Elevated Circular Center Action Button */}
        <div className="relative z-20 flex flex-col items-center pointer-events-none">
          <button
            type="button"
            onClick={handleCenterAction}
            aria-label="Input Nominasi Baru"
            title="Input Nominasi Baru"
            className="pointer-events-auto -mb-9 w-15 h-15 rounded-full bg-[linear-gradient(155deg,#a39460_0%,#8a7c4c_46%,#675c37_100%)] border-[4px] border-white shadow-[0_10px_24px_-4px_rgba(103,92,55,0.58)] flex items-center justify-center text-white active:scale-95 transition-transform cursor-pointer relative overflow-hidden"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-2 top-1 h-4 rounded-full bg-white/30 blur-[1px] pointer-events-none"
            />
            <Plus className="w-7 h-7 relative z-10" strokeWidth={2.5} />
          </button>
        </div>

        {/* Navigation Row */}
        <nav className="relative z-10 grid grid-cols-5 items-end pt-3.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] px-1.5">
          {leftItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1 transition-colors cursor-pointer ${
                  isActive ? 'text-[#8a7c4c]' : 'text-[#7c7b77] hover:text-[#24211c]'
                }`}
              >
                <span className={isActive ? 'scale-105 transition-transform' : ''}>{item.icon}</span>
                <span
                  className={`text-[10px] mt-1 whitespace-nowrap ${
                    isActive ? 'font-bold text-[#8a7c4c]' : 'font-medium text-[#7c7b77]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* Center label underneath floating button */}
          <button
            type="button"
            onClick={handleCenterAction}
            className="flex flex-col items-center justify-end pb-1 pt-6 text-[#675c37] cursor-pointer"
          >
            <span className="text-[10px] font-semibold whitespace-nowrap">Input</span>
          </button>

          {/* Right Tab: Laporan */}
          <button
            type="button"
            onClick={() => setActiveTab(rightItem.id)}
            className={`flex flex-col items-center justify-center py-1 transition-colors cursor-pointer ${
              activeTab === rightItem.id
                ? 'text-[#8a7c4c]'
                : 'text-[#7c7b77] hover:text-[#24211c]'
            }`}
          >
            <span className={activeTab === rightItem.id ? 'scale-105 transition-transform' : ''}>
              {rightItem.icon}
            </span>
            <span
              className={`text-[10px] mt-1 whitespace-nowrap ${
                activeTab === rightItem.id
                  ? 'font-bold text-[#8a7c4c]'
                  : 'font-medium text-[#7c7b77]'
              }`}
            >
              {rightItem.label}
            </span>
          </button>

          {/* Right Tab: Lainnya (opens full Sidebar drawer) */}
          <button
            type="button"
            onClick={() => onOpenMenu?.()}
            className="flex flex-col items-center justify-center py-1 text-[#7c7b77] hover:text-[#24211c] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
            <span className="text-[10px] font-medium mt-1 whitespace-nowrap">Lainnya</span>
          </button>
        </nav>
      </div>
    </div>
  );
};
