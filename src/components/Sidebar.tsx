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
  CheckCircle2,
  Sparkles,
  RefreshCw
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
  { id: 'cat-1', letter: 'a.', title: 'PENGHARGAAN KHIDMAH (RANTING)' },
  { id: 'cat-2', letter: 'b.', title: 'PENGHARGAAN KHIDMAH (GURU)' },
  { id: 'cat-3', letter: 'c.', title: 'PENGHARGAAN KHIDMAH (ALUMNI)' },
  { id: 'cat-4', letter: 'd.', title: 'PENGHARGAAN KHIDMAH (PENGURUS)' },
  { id: 'cat-5', letter: 'e.', title: 'PENGHARGAAN SANTRI TERBAIK' },
  { id: 'cat-6', letter: 'f.', title: 'PENGHARGAAN MURID TERBAIK' },
];

interface NavGroup {
  groupName: string;
  items: {
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: string;
    badgeColor?: string;
    desc: string;
  }[];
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
  const [isNominasiOpen, setIsNominasiOpen] = useState(true);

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

  const isAdmin = currentUser?.category === 'admin' || (currentUser?.role && currentUser.role.toUpperCase().includes('ADMIN'));
  const isPetugas = !isAdmin && (currentUser?.category === 'petugas' || (currentUser?.role && currentUser.role.toUpperCase().includes('PETUGAS')));

  const allowedCategoryIds = React.useMemo(() => {
    return getAllowedCategoryIdsForUser(currentUser);
  }, [currentUser]);

  const visibleNominationSubItems = React.useMemo(() => {
    if (isAdmin) return NOMINATION_SUBMENU_ITEMS;
    return NOMINATION_SUBMENU_ITEMS.filter((sub) => allowedCategoryIds.includes(sub.id));
  }, [isAdmin, allowedCategoryIds]);

  const navItems: NavGroup['items'] = [
    {
      id: 'dashboard',
      label: 'Dasbor Utama',
      icon: <LayoutDashboard className="w-5 h-5" />,
      desc: 'Ringkasan & Statistik',
    },
    {
      id: 'nominasi',
      label: isPetugas ? 'Ketentuan Nominasi' : 'Data Nominasi',
      icon: <Award className="w-5 h-5" />,
      badge: isPetugas ? 'Syarat' : '6 Cabang',
      badgeColor: 'bg-[#8a7c4c] text-white',
      desc: isPetugas ? 'Syarat 6 Kategori' : 'Cabang Penganugrahan',
    },
    {
      id: 'laporan',
      label: 'Laporan Pengisian',
      icon: <BarChart3 className="w-5 h-5" />,
      badge: 'Admin',
      badgeColor: 'bg-emerald-700 text-white',
      desc: 'Audit & Monitoring Akun',
    },
    {
      id: 'sertifikat',
      label: 'Cetak Sertifikat',
      icon: <FileCheck className="w-5 h-5" />,
      badge: 'Piagam',
      badgeColor: 'bg-[#675c37] text-white',
      desc: 'Generator E-Sertifikat',
    },
    {
      id: 'keuangan',
      label: 'Laporan Keuangan',
      icon: <DollarSign className="w-5 h-5" />,
      badge: 'Kas',
      badgeColor: 'bg-[#8a7c4c] text-white',
      desc: 'Kas & Transaksi',
    },
    {
      id: 'koordinasi',
      label: 'Panitia dan Tugas',
      icon: <Users className="w-5 h-5" />,
      desc: 'Rundown & Logistik',
    },
    {
      id: 'akun',
      label: 'Akun',
      icon: <UserPlus className="w-5 h-5" />,
      desc: 'Manajemen Akun Panitia',
    },
  ];

  // Filter items if user is Petugas (strictly limited to Ketentuan Nominasi only, Dasbor Utama disembunyikan)
  const visibleNavItems = isPetugas
    ? navItems.filter((item) => item.id === 'nominasi')
    : navItems;

  return (
    <>
      {/* DESKTOP STICKY SIDEBAR (Clean Sidogiri Minimal & Transparan) */}
      <aside
        className={`hidden md:flex flex-col bg-white/70 backdrop-blur-md text-[#24211c] transition-all duration-300 ease-in-out shrink-0 sticky top-0 h-screen z-30 select-none border-r border-[rgba(36,33,28,0.1)] ${
          collapsed ? 'w-20 p-2.5' : 'w-64 p-3'
        }`}
      >
        {/* Signature Milad Sidogiri Top Decorative Bar */}
        <div aria-hidden="true" className="grid grid-cols-[26%_1fr_8%] h-1.5 w-full shrink-0 mb-3 rounded-full overflow-hidden">
          <span className="bg-[#8a7c4c]"></span>
          <span className="bg-[#e5e2da]"></span>
          <span className="bg-[#7c7b77]"></span>
        </div>

        {/* Brand Header */}
        {!collapsed ? (
          <div 
            onClick={() => setActiveTab('dashboard')} 
            className="flex items-center space-x-2.5 p-2 mb-3 bg-white/80 rounded-xl border border-[rgba(36,33,28,0.08)] shadow-2xs cursor-pointer hover:bg-white transition"
          >
            <MiladLogo size="sm" className="w-8 h-8 shrink-0" />
            <div className="min-w-0 flex-1">
              <h2 className="font-extrabold text-xs tracking-tight text-[#24211c] leading-tight truncate">
                SIE PENGANUGERAHAN
              </h2>
              <div className="flex items-center space-x-1 mt-0.5">
                <span className="text-[9px] text-[#675c37] font-bold">MILAD SIDOGIRI</span>
                <span className="text-[9px] text-[#8a7c4c] font-medium">• 1448 H</span>
              </div>
            </div>
          </div>
        ) : (
          <div 
            onClick={() => setActiveTab('dashboard')} 
            className="flex justify-center mb-3 cursor-pointer"
            title="Sie Penganugerahan - Milad Sidogiri"
          >
            <MiladLogo size="sm" className="w-8 h-8 shrink-0" />
          </div>
        )}

        {/* Top User Profile Header Card (Expanded) */}
        {!collapsed && currentUser && (
          <div className="flex items-center space-x-3 p-2.5 mb-3 bg-white/60 hover:bg-white/80 rounded-xl transition">
            <div className="w-10 h-10 rounded-lg bg-[#8a7c4c] text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-xs text-[#24211c] truncate leading-tight">{currentUser.name}</p>
              <div className="flex items-center space-x-1.5 mt-1">
                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-[#8a7c4c]/15 text-[#675c37]">
                  {isAdmin ? 'ADMIN' : 'PETUGAS'}
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8a7c4c] animate-pulse"></span>
                  <span className="text-[10px] text-[#675c37]">Online</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Top User Profile Header Card (Collapsed) */}
        {collapsed && currentUser && (
          <div className="flex justify-center mb-3">
            <div 
              className="w-10 h-10 rounded-lg bg-[#8a7c4c] text-white font-bold flex items-center justify-center text-sm shadow-xs cursor-pointer relative group"
              title={`${currentUser.name} (${isAdmin ? 'ADMIN' : 'PETUGAS'})`}
            >
              {currentUser.name.charAt(0).toUpperCase()}
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#8a7c4c] border-2 border-[#efede7] rounded-full"></span>
            </div>
          </div>
        )}

        {/* Sidebar Header Title & Collapse/Expand Toggle Button */}
        <div className="flex items-center justify-between pb-2 mb-2">
          {!collapsed && (
            <div className="px-2">
              <span className="text-[10px] font-bold tracking-wider text-[#8a7c4c] uppercase flex items-center space-x-1">
                <Sparkles className="w-3 h-3 text-[#8a7c4c]" />
                <span>NAVIGASI</span>
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={toggleCollapsed}
            title={collapsed ? 'Perluas Navigasi' : 'Ciutkan Navigasi'}
            aria-label={collapsed ? 'Perluas Sidebar' : 'Ciutkan Sidebar'}
            className={`p-1.5 rounded-lg bg-black/5 hover:bg-black/10 text-[#675c37] hover:text-[#24211c] transition cursor-pointer active:scale-95 ${
              collapsed ? 'mx-auto' : ''
            }`}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav List Ordered 1 - 7 with Nested Data Nominasi (a - f) */}
        <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar pr-0.5">
          {visibleNavItems.map((item, idx) => {
            const isActive = activeTab === item.id;
            const isNominasi = item.id === 'nominasi';
            const navNumber = `${idx + 1}.`;

            return (
              <div key={item.id} className="space-y-1">
                <div className="relative flex items-center">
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
                    title={collapsed ? `${navNumber} ${item.label} (${item.desc})` : undefined}
                    className={`w-full flex items-center transition-all duration-150 cursor-pointer group relative ${
                      collapsed 
                        ? 'justify-center p-3 rounded-xl' 
                        : 'px-3 py-2.5 space-x-2.5 text-left rounded-xl'
                    } ${
                      isActive
                        ? 'bg-[#8a7c4c] text-white font-bold shadow-xs'
                        : 'text-[#4a463e] hover:text-[#24211c] hover:bg-black/5 font-medium'
                    }`}
                  >
                    <div
                      className={`transition-transform duration-150 shrink-0 ${
                        isActive 
                          ? 'scale-105 text-white' 
                          : 'group-hover:scale-105 text-[#675c37] group-hover:text-[#24211c]'
                      }`}
                    >
                      {item.icon}
                    </div>

                    {!collapsed && (
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs truncate tracking-tight">
                            <span className={`font-mono mr-1 ${isActive ? 'text-white/90' : 'text-[#8a7c4c] font-bold'}`}>
                              {navNumber}
                            </span>
                            {item.label}
                          </span>
                          {isNominasi ? (
                            <ChevronDown
                              className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                                isNominasiOpen ? 'rotate-180' : ''
                              } ${isActive ? 'text-white' : 'text-[#675c37]'}`}
                            />
                          ) : (
                            item.badge && !isActive && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-[#8a7c4c]/15 text-[#675c37] shrink-0">
                                {item.badge}
                              </span>
                            )
                          )}
                        </div>
                        <p className={`text-[10px] truncate leading-tight ${isActive ? 'text-white/90' : 'text-[#7c786e]'}`}>
                          {item.desc}
                        </p>
                      </div>
                    )}

                    {/* Floating Tooltip preview when collapsed */}
                    {collapsed && (
                      <div className="absolute left-full ml-3 px-3 py-1.5 bg-[#24211c] text-white text-xs font-bold rounded-lg shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                        <div className="text-[#c3b68b] font-bold">{navNumber} {item.label}</div>
                        <div className="text-[10px] text-[#efede7]/70 font-normal">{item.desc}</div>
                      </div>
                    )}
                  </button>
                </div>

                {/* Submenu a - f untuk Data Nominasi */}
                {isNominasi && !collapsed && isNominasiOpen && (
                  <div className="ml-4 pl-2.5 border-l-2 border-[#c3b68b]/60 space-y-1 py-0.5">
                    {visibleNominationSubItems.map((sub) => {
                      const isSubActive = activeTab === 'nominasi' && activeNominationBranchId === sub.id;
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
                          className={`w-full flex items-start gap-2 px-2.5 py-1.5 rounded-lg text-[10.5px] leading-snug text-left transition-all cursor-pointer ${
                            isSubActive
                              ? 'bg-[#8a7c4c]/15 text-[#675c37] font-extrabold border border-[#8a7c4c]/40 shadow-2xs'
                              : 'text-[#4a463e] hover:text-[#24211c] hover:bg-black/5 font-semibold border border-transparent'
                          }`}
                        >
                          <span className={`font-mono shrink-0 ${isSubActive ? 'text-[#8a7c4c] font-black' : 'text-[#8a7c4c]'}`}>
                            {sub.letter}
                          </span>
                          <span className="flex-1 uppercase tracking-tight">{sub.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="mt-auto pt-2 space-y-2">
          {!collapsed ? (
            <div className="p-2.5 bg-white/60 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-[10px] text-[#675c37]">
                <span className="flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3 text-[#8a7c4c]" />
                  <span>Firestore Cloud</span>
                </span>
                <span className="bg-[#8a7c4c]/15 text-[#675c37] px-1.5 py-0.2 rounded text-[9px] font-bold">
                  AKTIF
                </span>
              </div>

              {onRefreshData && (
                <button
                  type="button"
                  onClick={onRefreshData}
                  className="w-full py-1.5 px-2 bg-black/5 hover:bg-black/10 text-[#24211c] font-semibold text-xs rounded-lg transition flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#8a7c4c]" />
                  <span>Segarkan Data</span>
                </button>
              )}

              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full py-2 px-3 bg-black/5 hover:bg-black/10 text-[#675c37] hover:text-[#24211c] font-bold text-xs rounded-lg transition flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95"
                >
                  <LogOut className="w-3.5 h-3.5 text-[#8a7c4c]" />
                  <span>Keluar Akun</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-1.5">
              {onRefreshData && (
                <button
                  type="button"
                  onClick={onRefreshData}
                  title="Segarkan Data"
                  className="w-full p-2.5 bg-black/5 hover:bg-black/10 text-[#675c37] hover:text-[#24211c] rounded-xl flex items-center justify-center cursor-pointer transition active:scale-95"
                >
                  <RefreshCw className="w-4 h-4 text-[#8a7c4c]" />
                </button>
              )}
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  title="Keluar Akun (Logout)"
                  className="w-full p-2.5 bg-black/5 hover:bg-black/10 text-[#675c37] hover:text-[#24211c] rounded-xl flex items-center justify-center cursor-pointer transition active:scale-95"
                >
                  <LogOut className="w-4 h-4 text-[#8a7c4c]" />
                </button>
              )}
            </div>
          )}

          {!collapsed && (
            <p className="text-[9px] text-center text-[#7c786e] font-medium pt-1">
              Milad Pondok Pesantren Sidogiri
            </p>
          )}
        </div>
      </aside>

      {/* MOBILE SLIDE-OUT DRAWER OVERLAY & NAVIGATION */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={onCloseMobile}
          />

          <div className="relative w-80 max-w-[85vw] bg-[#efede7]/95 backdrop-blur-md text-[#24211c] h-full shadow-2xl flex flex-col p-4 z-50 animate-in slide-in-from-left duration-250">
            <div className="flex items-center justify-between pb-3 mb-3">
              <div className="flex items-center space-x-2.5">
                <MiladLogo size="sm" className="w-9 h-9 shrink-0" />
                <div>
                  <h3 className="font-bold text-xs text-[#24211c] tracking-wide">MILAD SIDOGIRI</h3>
                  <p className="text-[10px] text-[#675c37]">Sie Penganugerahan PPS</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg bg-black/5 text-[#675c37] hover:text-[#24211c] transition cursor-pointer"
                aria-label="Tutup Menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {currentUser && (
              <div className="p-3 mb-3 bg-white/70 rounded-xl flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-[#8a7c4c] font-bold text-white text-base flex items-center justify-center shrink-0 shadow-xs">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-xs text-[#24211c] truncate">{currentUser.name}</p>
                  <p className="text-[10px] text-[#675c37] font-medium">{currentUser.role}</p>
                </div>
              </div>
            )}

            <div className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
              {visibleNavItems.map((item, idx) => {
                const isActive = activeTab === item.id;
                const isNominasi = item.id === 'nominasi';
                const navNumber = `${idx + 1}.`;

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
                      className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        isActive
                          ? 'bg-[#8a7c4c] text-white shadow-xs font-bold'
                          : 'text-[#4a463e] hover:bg-black/5 hover:text-[#24211c]'
                      }`}
                    >
                      <div className={isActive ? 'text-white' : 'text-[#675c37]'}>
                        {item.icon}
                      </div>
                      <span className="flex-1 text-left">
                        <span className={`font-mono mr-1.5 ${isActive ? 'text-white/90' : 'text-[#8a7c4c] font-bold'}`}>
                          {navNumber}
                        </span>
                        {item.label}
                      </span>
                      {isNominasi && (
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                            isNominasiOpen ? 'rotate-180' : ''
                          } ${isActive ? 'text-white' : 'text-[#675c37]'}`}
                        />
                      )}
                    </button>

                    {isNominasi && isNominasiOpen && (
                      <div className="ml-4 pl-2.5 border-l-2 border-[#c3b68b]/60 space-y-1 py-0.5">
                        {visibleNominationSubItems.map((sub) => {
                          const isSubActive = activeTab === 'nominasi' && activeNominationBranchId === sub.id;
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
                              className={`w-full flex items-start gap-2 px-2.5 py-2 rounded-lg text-[11px] leading-snug text-left transition-all cursor-pointer ${
                                isSubActive
                                  ? 'bg-[#8a7c4c]/15 text-[#675c37] font-extrabold border border-[#8a7c4c]/40'
                                  : 'text-[#4a463e] hover:text-[#24211c] hover:bg-black/5 font-semibold border border-transparent'
                              }`}
                            >
                              <span className="font-mono text-[#8a7c4c] font-bold shrink-0">{sub.letter}</span>
                              <span className="flex-1 uppercase tracking-tight">{sub.title}</span>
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
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onCloseMobile) onCloseMobile();
                    onLogout();
                  }}
                  className="w-full py-2.5 bg-black/5 hover:bg-black/10 text-[#675c37] hover:text-[#24211c] font-bold text-xs rounded-xl flex items-center justify-center space-x-2 cursor-pointer transition"
                >
                  <LogOut className="w-4 h-4 text-[#8a7c4c]" />
                  <span>Keluar Akun</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
