import React, { useState, useEffect } from 'react';
import {
  Award,
  DollarSign,
  Users,
  FileCheck,
  LayoutDashboard,
  BarChart3,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  X,
  RefreshCw,
} from 'lucide-react';
import { ActiveTab, UserSession } from '../types';
import { MiladLogo } from './MiladLogo';
import { getAllowedCategoryIdsForUser } from '../utils/accountRoles';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeNominationBranchId?: string;
  onSelectNominationBranch?: (branchId: string) => void;
  currentUser?: UserSession | null;
  onLogout?: () => void;
  onRefreshData?: () => void;
  collapsed?: boolean;
  setCollapsed?: React.Dispatch<React.SetStateAction<boolean>>;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const NOMINATION_SUBMENU_ITEMS = [
  { id: 'cat-1', letter: 'a.', title: 'Khidmah Ranting' },
  { id: 'cat-2', letter: 'b.', title: 'Khidmah Guru' },
  { id: 'cat-3', letter: 'c.', title: 'Khidmah Alumni' },
  { id: 'cat-4', letter: 'd.', title: 'Khidmah Pengurus' },
  { id: 'cat-5', letter: 'e.', title: 'Santri Terbaik' },
  { id: 'cat-6', letter: 'f.', title: 'Murid Terbaik' },
];

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.ReactNode;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  activeNominationBranchId = 'cat-1',
  onSelectNominationBranch,
  currentUser,
  onLogout,
  onRefreshData,
  collapsed: externalCollapsed,
  setCollapsed: externalSetCollapsed,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const [isNominasiOpen, setIsNominasiOpen] = useState(false);

  useEffect(() => {
    if (activeTab === 'nominasi') {
      setIsNominasiOpen(true);
    }
  }, [activeTab]);

  const collapsed = externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;
  const toggleCollapsed = () => {
    if (externalSetCollapsed) {
      externalSetCollapsed(!collapsed);
    } else {
      setInternalCollapsed(!internalCollapsed);
    }
  };

  const isAdmin =
    currentUser?.category === 'admin' ||
    (currentUser?.role && currentUser.role.toUpperCase().includes('ADMIN'));
  const isPetugas =
    !isAdmin &&
    (currentUser?.category === 'petugas' ||
      (currentUser?.role && currentUser.role.toUpperCase().includes('PETUGAS')));

  const allowedCategoryIds = React.useMemo(
    () => getAllowedCategoryIdsForUser(currentUser),
    [currentUser]
  );

  const visibleNominationSubItems = React.useMemo(() => {
    if (isAdmin) return NOMINATION_SUBMENU_ITEMS;
    return NOMINATION_SUBMENU_ITEMS.filter((sub) => allowedCategoryIds.includes(sub.id));
  }, [isAdmin, allowedCategoryIds]);

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Beranda',
      icon: <LayoutDashboard className="w-[18px] h-[18px]" />,
    },
    {
      id: 'nominasi',
      label: isPetugas ? 'Ketentuan Nominasi' : 'Data Nominasi',
      icon: <Award className="w-[18px] h-[18px]" />,
    },
    {
      id: 'laporan',
      label: 'Laporan Pengisian',
      icon: <BarChart3 className="w-[18px] h-[18px]" />,
    },
    {
      id: 'sertifikat',
      label: 'Cetak Sertifikat',
      icon: <FileCheck className="w-[18px] h-[18px]" />,
    },
    {
      id: 'keuangan',
      label: 'Keuangan',
      icon: <DollarSign className="w-[18px] h-[18px]" />,
    },
    {
      id: 'koordinasi',
      label: 'Panitia & Tugas',
      icon: <Users className="w-[18px] h-[18px]" />,
    },
    {
      id: 'akun',
      label: 'Kelola Akun',
      icon: <UserPlus className="w-[18px] h-[18px]" />,
    },
  ];

  const visibleNavItems = isPetugas
    ? navItems.filter((item) => item.id === 'nominasi')
    : navItems;

  return (
    <>
      {/* DESKTOP STICKY SIDEBAR — Calm, airy, rounded, zero clutter */}
      <aside
        className={`hidden md:flex flex-col bg-white/88 backdrop-blur-md text-[#24211c] transition-all duration-300 ease-in-out shrink-0 sticky top-0 h-screen z-30 select-none border-r border-[rgba(36,33,28,0.08)] ${
          collapsed ? 'w-[78px] px-2.5 py-4' : 'w-[252px] px-3.5 py-5'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`flex items-center mb-5 ${
            collapsed ? 'justify-center' : 'justify-between px-1.5'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab(isPetugas ? 'nominasi' : 'dashboard')}
            className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-[#f7f6f2] border border-[rgba(36,33,28,0.08)] flex items-center justify-center shrink-0 p-1">
              <MiladLogo size="sm" className="w-full h-full object-contain" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#24211c] leading-tight truncate">
                  Sie Penganugerahan
                </p>
                <p className="text-[10.5px] font-medium text-[#8a7c4c] leading-tight truncate mt-0.5">
                  Milad Sidogiri · 1448 H
                </p>
              </div>
            )}
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Ciutkan Sidebar"
              aria-label="Ciutkan Sidebar"
              className="p-1.5 rounded-full text-[#7c7b77] hover:text-[#24211c] hover:bg-[#f2eee3] transition cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            type="button"
            onClick={toggleCollapsed}
            title="Perluas Sidebar"
            aria-label="Perluas Sidebar"
            className="mx-auto mb-4 p-1.5 rounded-full text-[#7c7b77] hover:text-[#24211c] hover:bg-[#f2eee3] transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
          {visibleNavItems.map((item) => {
            const isActive = activeTab === item.id;
            const isNominasi = item.id === 'nominasi';

            return (
              <div key={item.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    if (isNominasi && !collapsed) {
                      if (activeTab === 'nominasi') {
                        setIsNominasiOpen((prev) => !prev);
                      } else {
                        setIsNominasiOpen(true);
                        setActiveTab(item.id);
                      }
                    } else {
                      setActiveTab(item.id);
                    }
                  }}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center transition-colors cursor-pointer group relative ${
                    collapsed
                      ? 'justify-center p-2.5 rounded-2xl'
                      : 'px-3.5 py-2.5 gap-3 text-left rounded-2xl'
                  } ${
                    isActive
                      ? 'bg-[linear-gradient(135deg,#978958_0%,#8a7c4c_55%,#74673d_100%)] text-white font-semibold shadow-[0_6px_16px_-6px_rgba(138,124,76,0.5)]'
                      : 'text-[#4e4a42] hover:text-[#24211c] hover:bg-[#f7f6f2] font-medium'
                  }`}
                >
                  <span
                    className={`shrink-0 ${
                      isActive ? 'text-white' : 'text-[#8a7c4c] group-hover:text-[#675c37]'
                    }`}
                  >
                    {item.icon}
                  </span>

                  {!collapsed && (
                    <>
                      <span className="flex-1 text-[13px] truncate whitespace-nowrap">
                        {item.label}
                      </span>
                      {isNominasi && (
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                            isNominasiOpen ? 'rotate-180' : ''
                          } ${isActive ? 'text-white/90' : 'text-[#a9a7a2]'}`}
                        />
                      )}
                    </>
                  )}

                  {collapsed && (
                    <span className="absolute left-full ml-3 px-3 py-1.5 bg-[#24211c] text-white text-xs font-medium rounded-xl shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                      {item.label}
                    </span>
                  )}
                </button>

                {/* Clean Submenu for 6 Nomination Branches */}
                {isNominasi && !collapsed && isNominasiOpen && (
                  <div className="ml-5 pl-3 border-l border-[#d8cfb6] space-y-0.5 py-1">
                    {visibleNominationSubItems.map((sub) => {
                      const isSubActive =
                        activeTab === 'nominasi' && activeNominationBranchId === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            if (onSelectNominationBranch) {
                              onSelectNominationBranch(sub.id);
                            } else {
                              setActiveTab('nominasi');
                            }
                          }}
                          className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[12px] text-left transition-colors cursor-pointer ${
                            isSubActive
                              ? 'bg-[#f2eee3] text-[#675c37] font-semibold'
                              : 'text-[#6c6962] hover:text-[#24211c] hover:bg-[#f7f6f2] font-normal'
                          }`}
                        >
                          <span className="text-[11px] font-semibold text-[#8a7c4c] w-4 shrink-0">
                            {sub.letter}
                          </span>
                          <span className="truncate">{sub.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Clean Sidebar Footer */}
        <div className="mt-auto pt-4 border-t border-[rgba(36,33,28,0.07)] space-y-2">
          {!collapsed && currentUser && (
            <div className="flex items-center gap-2.5 px-2 pb-2">
              <div className="w-8 h-8 rounded-full bg-[#f2eee3] border border-[#c3b68b]/60 text-[#675c37] font-bold text-xs flex items-center justify-center shrink-0">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-[#24211c] truncate">
                  {currentUser.name}
                </p>
                <p className="text-[10.5px] text-[#7c7b77] truncate">{currentUser.role}</p>
              </div>
            </div>
          )}

          <div className={`flex ${collapsed ? 'flex-col gap-1.5' : 'items-center gap-1.5'}`}>
            {onRefreshData && (
              <button
                type="button"
                onClick={onRefreshData}
                title="Segarkan Data"
                className={`flex items-center justify-center gap-1.5 rounded-xl bg-[#f7f6f2] hover:bg-[#ede9df] text-[#4e4a42] text-xs font-medium transition-colors cursor-pointer ${
                  collapsed ? 'p-2.5 w-full' : 'flex-1 py-2 px-3'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#8a7c4c]" />
                {!collapsed && <span>Segarkan</span>}
              </button>
            )}

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="Keluar Akun"
                className={`flex items-center justify-center gap-1.5 rounded-xl bg-[#f7f6f2] hover:bg-[#f2eee3] text-[#675c37] hover:text-[#24211c] text-xs font-medium transition-colors cursor-pointer ${
                  collapsed ? 'p-2.5 w-full' : 'flex-1 py-2 px-3'
                }`}
              >
                <LogOut className="w-3.5 h-3.5 text-[#8a7c4c]" />
                {!collapsed && <span>Keluar</span>}
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* MOBILE SLIDE-OUT DRAWER — Matching calm rounded design */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#24211c]/35 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />

          <div className="relative w-[300px] max-w-[84vw] bg-[#faf9f6] text-[#24211c] h-full rounded-r-[28px] shadow-2xl flex flex-col p-5 z-50">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[rgba(36,33,28,0.08)]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-white border border-[rgba(36,33,28,0.08)] flex items-center justify-center shrink-0 p-1">
                  <MiladLogo size="sm" className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-[#24211c] truncate">
                    Sie Penganugerahan
                  </h3>
                  <p className="text-[11px] text-[#8a7c4c] font-medium truncate">
                    Milad Sidogiri · 1448 H
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-2 rounded-full bg-[#efede7] text-[#675c37] hover:text-[#24211c] transition cursor-pointer shrink-0"
                aria-label="Tutup Menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {currentUser && (
              <div className="p-3.5 mb-4 bg-white border border-[rgba(36,33,28,0.07)] rounded-2xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[linear-gradient(135deg,#978958_0%,#675c37_100%)] font-bold text-white text-sm flex items-center justify-center shrink-0">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[13px] text-[#24211c] truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-[11px] text-[#7c7b77] truncate">{currentUser.role}</p>
                </div>
              </div>
            )}

            <div className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
              {visibleNavItems.map((item) => {
                const isActive = activeTab === item.id;
                const isNominasi = item.id === 'nominasi';

                return (
                  <div key={item.id} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (isNominasi) {
                          if (activeTab === 'nominasi') {
                            setIsNominasiOpen((prev) => !prev);
                          } else {
                            setIsNominasiOpen(true);
                            setActiveTab(item.id);
                          }
                        } else {
                          setActiveTab(item.id);
                          if (onCloseMobile) onCloseMobile();
                        }
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-[13px] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[linear-gradient(135deg,#978958_0%,#8a7c4c_55%,#74673d_100%)] text-white font-semibold shadow-xs'
                          : 'text-[#4e4a42] hover:bg-[#efede7]/70 hover:text-[#24211c] font-medium'
                      }`}
                    >
                      <span className={isActive ? 'text-white' : 'text-[#8a7c4c]'}>
                        {item.icon}
                      </span>
                      <span className="flex-1 text-left truncate">{item.label}</span>
                      {isNominasi && (
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                            isNominasiOpen ? 'rotate-180' : ''
                          } ${isActive ? 'text-white' : 'text-[#a9a7a2]'}`}
                        />
                      )}
                    </button>

                    {isNominasi && isNominasiOpen && (
                      <div className="ml-5 pl-3 border-l border-[#d8cfb6] space-y-0.5 py-1">
                        {visibleNominationSubItems.map((sub) => {
                          const isSubActive =
                            activeTab === 'nominasi' && activeNominationBranchId === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                if (onSelectNominationBranch) {
                                  onSelectNominationBranch(sub.id);
                                } else {
                                  setActiveTab('nominasi');
                                }
                                if (onCloseMobile) onCloseMobile();
                              }}
                              className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-[12.5px] text-left transition-colors cursor-pointer ${
                                isSubActive
                                  ? 'bg-[#f2eee3] text-[#675c37] font-semibold'
                                  : 'text-[#6c6962] hover:text-[#24211c] hover:bg-[#efede7]/60'
                              }`}
                            >
                              <span className="text-[11px] font-semibold text-[#8a7c4c] w-4 shrink-0">
                                {sub.letter}
                              </span>
                              <span className="truncate">{sub.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {currentUser && onLogout && (
              <div className="pt-4 mt-2 border-t border-[rgba(36,33,28,0.08)] flex items-center gap-2">
                {onRefreshData && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onCloseMobile) onCloseMobile();
                      onRefreshData();
                    }}
                    className="flex-1 py-2.5 bg-[#efede7] hover:bg-[#e5e2da] text-[#24211c] font-medium text-xs rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#8a7c4c]" />
                    <span>Segarkan</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (onCloseMobile) onCloseMobile();
                    onLogout();
                  }}
                  className="flex-1 py-2.5 bg-[#efede7] hover:bg-[#e5e2da] text-[#675c37] font-semibold text-xs rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <LogOut className="w-3.5 h-3.5 text-[#8a7c4c]" />
                  <span>Keluar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
