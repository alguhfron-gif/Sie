import React, { useState } from 'react';
import { Users, CheckCircle2, Clock, Plus, PackageCheck, AlertCircle, Edit2, Trash2, ShieldCheck, UserCheck, FileText, Code, Box, Image, ChevronRight, FileSpreadsheet, Timer } from 'lucide-react';
import { CommitteeTask, InventoryItem, RundownItem, TaskStatus, UserSession, AgendaDeadline } from '../types';
import { exportToCSV } from '../services/webhookService';
import { ContentHeader } from './ContentHeader';
import { CollapsibleSection } from './CollapsibleSection';
import { AgendaCountdownPanel } from './AgendaCountdownPanel';
import { MiladCountdownPosterCard } from './MiladCountdownPosterCard';
import { computeCountdown } from '../utils/agendaCountdown';

interface CoordinationViewProps {
  tasks: CommitteeTask[];
  inventory: InventoryItem[];
  rundown: RundownItem[];
  agendaDeadlines?: AgendaDeadline[];
  onAddAgendaDeadline?: (item: Omit<AgendaDeadline, 'id' | 'updatedAt'>) => Promise<void> | void;
  onUpdateAgendaDeadline?: (item: AgendaDeadline) => Promise<void> | void;
  onDeleteAgendaDeadline?: (id: string) => Promise<void> | void;
  initialSubTab?: 'structure' | 'tasks' | 'inventory' | 'rundown' | 'deadline';
  onClearInitialSubTab?: () => void;
  onAddTask: (task: Omit<CommitteeTask, 'id'>) => void;
  onUpdateTaskStatus: (id: string, status: TaskStatus) => void;
  onDeleteTask: (id: string) => void;
  onAddInventory: (inv: Omit<InventoryItem, 'id'>) => void;
  currentUser?: UserSession | null;
}

interface CommitteeRole {
  id: string;
  name: string;
  title: string;
  field?: string;
  badge: string;
  color: string;
  responsibilities: string[];
}

const COMMITTEE_STRUCTURE: CommitteeRole[] = [
  {
    id: 'role-1',
    name: 'BIRRIL WALID',
    title: 'KETUA',
    badge: 'Pimpinan Utama',
    color: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    responsibilities: [
      'Mengarahkan dan mengoordinasikan seluruh anggota Sie Penganugerahan.',
      'Memastikan seluruh tugas berjalan sesuai dengan SOP Sie Penganugerahan.',
      'Bertanggung jawab atas pelaksanaan tugas dan koordinasi internal sie.',
      'Mengawasi dan mengevaluasi pelaksanaan tugas setiap anggota.',
      'Mengambil keputusan terkait pelaksanaan tugas dan kegiatan sie.',
    ],
  },
  {
    id: 'role-2',
    name: 'LAILUR MUBAROK',
    title: 'WAKIL KETUA',
    badge: 'Wakil Pimpinan',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    responsibilities: [
      'Membantu Ketua dalam mengoordinasikan pelaksanaan tugas sie.',
      'Bertanggung jawab atas pengadaan barang yang dibutuhkan oleh sie.',
      'Menjalin komunikasi dan koordinasi dengan pihak affiliate/mitra terkait.',
      'Membantu mengawasi pelaksanaan tugas anggota sie.',
      'Menggantikan tugas Ketua apabila berhalangan.',
    ],
  },
  {
    id: 'role-3',
    name: 'ABDUL MAJID',
    title: 'ADMIN SIE PENGANUGERAHAN',
    badge: 'Administrasi & Data',
    color: 'bg-sky-100 text-sky-800 border-sky-200',
    responsibilities: [
      'Bertanggung jawab atas seluruh urusan administrasi dan pengelolaan sistem sie.',
      'Menangani surat-menyurat dan dokumen resmi Sie Penganugerahan.',
      'Mengurus pengadaan Alat Tulis Kantor (ATK) yang dibutuhkan.',
      'Menjalin komunikasi intensif dengan pihak luar, seperti IASS dan pihak terkait lainnya.',
      'Mengarsipkan dokumen-dokumen penting Sie Penganugerahan.',
      'Menjadi notulen dalam setiap rapat Sie Penganugerahan.',
      'Menyusun dan mengonsep rangkaian acara penganugerahan.',
    ],
  },
  {
    id: 'role-4',
    name: 'MOH ALI GHUFRON',
    title: 'BENDAHARA SIE PENGANUGERAHAN',
    field: 'BIDANG KEUANGAN & ANGGARAN',
    badge: 'Keuangan & Anggaran',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    responsibilities: [
      'Mengelola kas keuangan sie serta menyusun pembukuan dan laporan keuangan real-time.',
      'Menangani pencatatan transaksi RAPB dan bukti kuitansi / nota fisik.',
      'Menjalin komunikasi dan koordinasi pencairan dropping dana dari Bendahara Umum Milad.',
      'Memastikan koordinasi antar-sie berjalan dengan baik.',
      'Membuat dan mengembangkan aplikasi yang dapat menunjang kegiatan Sie Penganugerahan.',
      'Mengelola dan melakukan pemeliharaan terhadap aplikasi yang digunakan oleh Sie Penganugerahan.',
      'Menyediakan konsumsi untuk rapat dan kegiatan kerja serta menyusun laporan pertanggungjawaban.',
    ],
  },
  {
    id: 'role-5',
    name: 'GHONI',
    title: 'ANGGOTA',
    field: 'BIDANG PENGADAAN DAN KOORDINASI ANTAR-MADRASAH',
    badge: 'Pengadaan & Madrasah',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    responsibilities: [
      'Menyediakan dan mengelola data yang dibutuhkan oleh Sie Penganugerahan.',
      'Menjalin komunikasi intensif dengan pihak internal, seperti madrasah dan pihak terkait lainnya.',
      'Membantu pengadaan barang yang dibutuhkan oleh sie.',
      'Menjalin komunikasi dan koordinasi dengan pihak affiliate/mitra terkait.',
    ],
  },
  {
    id: 'role-6',
    name: 'FARIHIN & FITRA',
    title: 'ANGGOTA',
    field: 'BIDANG INVENTARIS',
    badge: 'Inventaris & Logistik',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    responsibilities: [
      'Membuat dan mengelola inventaris Sie Penganugerahan.',
      'Bertanggung jawab atas perawatan dan pemeliharaan inventaris sie.',
      'Memastikan seluruh inventaris tercatat dengan baik.',
      'Memastikan ketersediaan inventaris sesuai dengan kebutuhan kegiatan.',
      'Melakukan pengecekan kondisi inventaris sebelum dan setelah kegiatan.',
      'Melaporkan kondisi dan kebutuhan inventaris kepada Ketua Sie Penganugerahan.',
    ],
  },
  {
    id: 'role-7',
    name: 'SULTAN & HALIM',
    title: 'ANGGOTA',
    field: 'BIDANG DESAIN DAN DOKUMENTASI',
    badge: 'Desain & Dokumentasi',
    color: 'bg-rose-100 text-rose-800 border-rose-200',
    responsibilities: [
      'Mendesain segala kebutuhan visual Sie Penganugerahan.',
      'Menyiapkan desain yang diperlukan untuk mendukung pelaksanaan kegiatan penganugerahan.',
      'Mendokumentasikan setiap kegiatan dan acara penganugerahan.',
      'Mengelola dan menyimpan hasil dokumentasi kegiatan.',
      'Berkoordinasi dengan Ketua dan anggota sie terkait kebutuhan desain serta dokumentasi.',
      'Memastikan hasil desain dan dokumentasi tersedia sesuai kebutuhan dan waktu yang telah ditentukan.',
    ],
  },
];

export const CoordinationView: React.FC<CoordinationViewProps> = ({
  tasks,
  inventory,
  rundown,
  agendaDeadlines = [],
  onAddAgendaDeadline,
  onUpdateAgendaDeadline,
  onDeleteAgendaDeadline,
  initialSubTab,
  onClearInitialSubTab,
  onAddTask,
  onUpdateTaskStatus,
  onDeleteTask,
  onAddInventory,
  currentUser,
}) => {
  const isPetugas = currentUser?.category === 'petugas' || (currentUser?.role ? currentUser.role.toUpperCase().includes('PETUGAS') : false);
  const isAdmin = !isPetugas;

  const [subTab, setSubTab] = useState<'structure' | 'tasks' | 'inventory' | 'rundown' | 'deadline'>(initialSubTab || 'structure');
  const [selectedAgendaId, setSelectedAgendaId] = useState<string | null>(null);
  const [agendaAddTrigger, setAgendaAddTrigger] = useState(0);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isInvModalOpen, setIsInvModalOpen] = useState(false);

  React.useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
      if (onClearInitialSubTab) onClearInitialSubTab();
    }
  }, [initialSubTab, onClearInitialSubTab]);

  const activeDeadlineCount = agendaDeadlines.filter((d) => !d.isCompleted).length;

  // New Task State
  const [taskTitle, setTaskTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [taskStatus, setTaskStatus] = useState<TaskStatus>('Terencana');
  const [priority, setPriority] = useState<'Rendah' | 'Sedang' | 'Tinggi'>('Tinggi');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);

  // New Inventory State
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState(10);
  const [unit, setUnit] = useState('Unit');
  const [invStatus, setInvStatus] = useState<'Tersedia' | 'Menunggu Pesanan' | 'Perlu Tambah'>('Tersedia');
  const [invNotes, setInvNotes] = useState('');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    const newTask = {
      title: taskTitle,
      assignee: assignee || 'Panitia Sie',
      status: taskStatus,
      priority,
      dueDate,
    };

    onAddTask(newTask);

    setTaskTitle('');
    setIsTaskModalOpen(false);
  };

  const handleCreateInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;

    const newInv = {
      itemName,
      quantity,
      unit,
      status: invStatus,
      notes: invNotes,
    };

    onAddInventory(newInv);

    setItemName('');
    setIsInvModalOpen(false);
  };

  const handleExportCommittee = async () => {
    const headers = ['NO', 'NAMA TUGAS / BARANG', 'PENANGGUNG JAWAB / KET', 'STATUS', 'PRIORITAS / JUMLAH', 'TENGAT WAKTU'];
    const taskRows = tasks.map((t, i) => [
      i + 1,
      t.title,
      t.assignee,
      t.status,
      `Prioritas: ${t.priority}`,
      t.dueDate,
    ]);
    const invRows = inventory.map((inv, i) => [
      tasks.length + i + 1,
      `[LOGISTIK] ${inv.itemName}`,
      inv.notes || '-',
      inv.status,
      `${inv.quantity} ${inv.unit}`,
      '-',
    ]);

    exportToCSV('Data_Panitia_dan_Logistik_Sie_Penganugerahan.csv', headers, [...taskRows, ...invRows]);
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Content Header & Breadcrumbs */}
      <ContentHeader
        title="Koordinasi Panitia & Logistik"
        subtitle="Struktur Panitia, Manajemen Tugas, Logistik Trofi, dan Rundown Malam Penganugerahan"
        activeTab="koordinasi"
      />

      {/* Top Header Box in Milad Sidogiri Clean Style */}
      <div className="bg-white border border-[rgba(36,33,28,0.12)] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-[#8a7c4c]" />
            <h1 className="text-base font-extrabold text-[#24211c]">Koordinasi Panitia & Operasional Acara</h1>
          </div>
          <p className="text-xs text-[#7c7b77] mt-1">
            Struktur dan pembagian tugas panitia, manajemen papan tugas, inventarisasi trofi & perlengkapan, serta rundown acara.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCommittee}
            title="Ekspor Data Panitia, Tugas, dan Logistik ke CSV"
            className="flex items-center space-x-1.5 bg-white hover:bg-[#f7f6f2] text-[#24211c] border border-[rgba(36,33,28,0.15)] font-bold px-3.5 py-2 rounded-xl text-xs transition shadow-2xs cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#8a7c4c]" />
            <span>Ekspor ke CSV</span>
          </button>

          {/* SubTab Toggle */}
          <div className="flex items-center bg-[#efede7] p-1 rounded-xl border border-[rgba(36,33,28,0.1)] text-xs font-semibold gap-1 overflow-x-auto touch-scroll-x no-scrollbar">
            <button
              onClick={() => setSubTab('structure')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                subTab === 'structure' ? 'bg-[#8a7c4c] text-white shadow-2xs font-bold' : 'text-[#7c7b77] hover:text-[#24211c]'
              }`}
            >
              Struktur Panitia
            </button>
            <button
              onClick={() => setSubTab('tasks')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                subTab === 'tasks' ? 'bg-[#8a7c4c] text-white shadow-2xs font-bold' : 'text-[#7c7b77] hover:text-[#24211c]'
              }`}
            >
              Tugas Panitia
            </button>
            <button
              onClick={() => setSubTab('inventory')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                subTab === 'inventory' ? 'bg-[#8a7c4c] text-white shadow-2xs font-bold' : 'text-[#7c7b77] hover:text-[#24211c]'
              }`}
            >
              Perlengkapan
            </button>
            <button
              onClick={() => setSubTab('rundown')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                subTab === 'rundown' ? 'bg-[#8a7c4c] text-white shadow-2xs font-bold' : 'text-[#7c7b77] hover:text-[#24211c]'
              }`}
            >
              Rundown Acara
            </button>
            <button
              onClick={() => setSubTab('deadline')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                subTab === 'deadline' ? 'bg-[#8a7c4c] text-white shadow-2xs font-bold' : 'text-[#7c7b77] hover:text-[#24211c]'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>Countdown Deadline</span>
              {activeDeadlineCount > 0 && (
                <span
                  className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                    subTab === 'deadline'
                      ? 'bg-white/25 text-white'
                      : 'bg-[#f2eee3] text-[#675c37] border border-[#c3b68b]/50'
                  }`}
                >
                  {activeDeadlineCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* SubTab 0: Structure */}
      {subTab === 'structure' && (
        <CollapsibleSection
          sectionId="coordination_structure_section"
          title="Struktur Organisasi & Pembagian Tugas Panitia"
          subtitle="Rincian wewenang, penanggung jawab (PIC), dan lingkup kerja panitia Sie Penganugerahan"
          icon={<Users className="w-4 h-4 text-emerald-600" />}
          badge={
            <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              {COMMITTEE_STRUCTURE.length} Jabatan
            </span>
          }
        >
          <div className="space-y-6">
            <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-200/60 px-2.5 py-1 rounded-lg">
                  Struktur Organisasi Resmi
                </span>
                <h2 className="text-base font-extrabold text-slate-900 mt-2">
                  Pembagian Tugas & Tanggung Jawab Sie Penganugerahan
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Panduan tugas dan lingkup kerja seluruh pengurus dan anggota Sie Penganugerahan.
                </p>
              </div>

              <button
                onClick={() => setSubTab('tasks')}
                className="inline-flex items-center space-x-1.5 bg-[#00a65a] hover:bg-[#008d4c] text-white px-4 py-2 rounded-2xl text-xs font-extrabold transition shadow-sm shrink-0 cursor-pointer"
              >
                <span>Lihat Papan Tugas</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {COMMITTEE_STRUCTURE.map((role, idx) => (
                <div
                  key={role.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-sm transition flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400">#{idx + 1} SIE PENGANUGERAHAN</span>
                        <h3 className="text-base font-black text-slate-900 tracking-tight leading-tight mt-0.5">
                          {role.name}
                        </h3>
                        <p className="text-xs font-bold text-emerald-700 mt-0.5">
                          {role.title} {role.field ? `— ${role.field}` : ''}
                        </p>
                      </div>

                      <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border shrink-0 ${role.color}`}>
                        {role.badge}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Rincian Tugas & Wewenang:</p>
                      <ul className="space-y-1.5">
                        {role.responsibilities.map((resp, rIdx) => (
                          <li key={rIdx} className="text-xs text-slate-700 flex items-start space-x-2">
                            <span className="text-emerald-500 font-bold shrink-0">•</span>
                            <span>{resp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Panitia Sie Penganugerahan</span>
                    <button
                      onClick={() => {
                        setAssignee(role.name);
                        setSubTab('tasks');
                        setIsTaskModalOpen(true);
                      }}
                      className="text-emerald-700 font-extrabold hover:underline cursor-pointer"
                    >
                      + Tambah Tugas PIC
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CollapsibleSection>
      )}

      {/* SubTab 1: Tasks Board */}
      {subTab === 'tasks' && (
        <CollapsibleSection
          sectionId="coordination_tasks_section"
          title="Papan Tugas & Operasional Panitia"
          subtitle="Pemantauan progres pengerjaan tugas per kriteria status (Terencana, Berjalan, Selesai)"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          badge={
            <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              {tasks.length} Tugas
            </span>
          }
        >
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900">Daftar Tugas Panitia Sie Penganugerahan</h3>
              <button
                onClick={() => setIsTaskModalOpen(true)}
                className="flex items-center space-x-1.5 bg-[#00a65a] hover:bg-[#008d4c] text-white px-4 py-2 rounded-2xl text-xs font-extrabold transition shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Tugas</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(['Terencana', 'Berjalan', 'Selesai'] as TaskStatus[]).map((colStatus) => {
                const columnTasks = tasks.filter((t) => t.status === colStatus);
                return (
                  <div key={colStatus} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <span className="font-extrabold text-slate-900 text-xs flex items-center space-x-1.5">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            colStatus === 'Selesai'
                              ? 'bg-emerald-500'
                              : colStatus === 'Berjalan'
                              ? 'bg-teal-500'
                              : 'bg-slate-400'
                          }`}
                        ></span>
                        <span>{colStatus}</span>
                      </span>
                      <span className="bg-emerald-100 border border-emerald-200 text-emerald-900 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {columnTasks.map((t) => (
                        <div key={t.id} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                          <div className="flex items-start justify-between">
                            <h4 className="text-xs font-bold text-slate-900">{t.title}</h4>
                            <span
                              className={`text-[9px] font-black px-2 py-0.5 rounded-md border ${
                                t.priority === 'Tinggi'
                                   ? 'bg-rose-100 text-rose-800 border-rose-200'
                                  : t.priority === 'Sedang'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                  : 'bg-slate-200 text-slate-700 border-slate-300'
                              }`}
                            >
                              {t.priority}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-slate-500 pt-1">
                            <span>PIC: <strong className="text-slate-800">{t.assignee}</strong></span>
                            <div className="flex items-center gap-1.5">
                              <span>Tenggat: {t.dueDate}</span>
                              {t.dueDate && t.status !== 'Selesai' && (() => {
                                const cd = computeCountdown(t.dueDate, '23:59', Date.now(), false);
                                const badgeClass =
                                  cd.urgency === 'overdue'
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : cd.urgency === 'critical'
                                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                                    : cd.urgency === 'soon'
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-[#f2eee3] text-[#675c37] border-[#c3b68b]/50';
                                return (
                                  <span className={`text-[9.5px] font-mono font-extrabold px-1.5 py-0.5 rounded border tabular-nums ${badgeClass}`}>
                                    {cd.shortLabel}
                                  </span>
                                );
                              })()}
                            </div>
                          </div>

                          {/* Status Quick Switcher */}
                          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                            <select
                              value={t.status}
                              onChange={(e) => onUpdateTaskStatus(t.id, e.target.value as TaskStatus)}
                              className="text-[10px] bg-white border border-slate-200 rounded-lg px-2 py-1 font-semibold text-slate-800 cursor-pointer"
                            >
                              <option value="Terencana">Terencana</option>
                              <option value="Berjalan">Berjalan</option>
                              <option value="Selesai">Selesai ✓</option>
                            </select>

                            {isAdmin && (
                              <button
                                onClick={() => onDeleteTask(t.id)}
                                className="text-rose-600 hover:text-rose-700 text-[10px] font-semibold underline cursor-pointer"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                        </div>
                      ))}

                      {columnTasks.length === 0 && (
                        <div className="p-4 text-center text-xs text-slate-400 italic">Kosong</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CollapsibleSection>
      )}

      {/* SubTab 2: Inventory */}
      {subTab === 'inventory' && (
        <CollapsibleSection
          sectionId="coordination_inventory_section"
          title="Inventaris & Logistik Perlengkapan"
          subtitle="Pencatatan trofi, plakat, kertas sertifikat, stempel, dan peralatan pendukung penganugerahan"
          icon={<PackageCheck className="w-4 h-4 text-emerald-600" />}
          badge={
            <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              {inventory.length} Barang
            </span>
          }
        >
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900">Inventaris & Logistik Sie Penganugerahan</h3>
              <button
                onClick={() => setIsInvModalOpen(true)}
                className="flex items-center space-x-1.5 bg-[#00a65a] hover:bg-[#008d4c] text-white px-4 py-2 rounded-2xl text-xs font-extrabold transition shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Perlengkapan</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {inventory.map((inv) => (
                <div key={inv.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">{inv.itemName}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Jumlah: <strong className="text-emerald-800 font-bold">{inv.quantity} {inv.unit}</strong>
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${
                        inv.status === 'Tersedia'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : inv.status === 'Menunggu Pesanan'
                          ? 'bg-teal-100 text-teal-800 border-teal-200'
                          : 'bg-rose-100 text-rose-800 border-rose-200'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>

                  {inv.notes && (
                    <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                      "{inv.notes}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </CollapsibleSection>
      )}

      {/* SubTab 3: Rundown */}
      {subTab === 'rundown' && (
        <CollapsibleSection
          sectionId="coordination_rundown_section"
          title="Rundown & Susunan Acara Malam Penganugerahan"
          subtitle="Jadwal waktu, alur acara, dan pembagian tugas PIC saat gelaran Malam Penganugerahan"
          icon={<Clock className="w-4 h-4 text-emerald-600" />}
          badge={
            <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              {rundown.length} Sesi
            </span>
          }
        >
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Susunan Acara (Rundown) Malam Penganugerahan</h3>
            <div className="space-y-3">
              {rundown.map((rd, idx) => (
                <div key={rd.id} className="flex items-start space-x-4 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center font-bold text-xs shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-extrabold text-emerald-900 bg-emerald-100 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                        {rd.timeSlot}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">PIC: <strong className="text-slate-800">{rd.pic}</strong></span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm mt-1">{rd.activity}</h4>
                    {rd.notes && <p className="text-xs text-slate-500 mt-0.5">{rd.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CollapsibleSection>
      )}

      {/* SubTab 4: Countdown Deadline Agenda & Poster Harian */}
      {subTab === 'deadline' && (
        <div className="grid grid-cols-1 xl:grid-cols-[340px_1fr] gap-4 items-start">
          <MiladCountdownPosterCard
            items={agendaDeadlines}
            selectedId={selectedAgendaId}
            onSelectId={setSelectedAgendaId}
            isAdmin={isAdmin}
            onAddNew={() => setAgendaAddTrigger((c) => c + 1)}
          />
          <AgendaCountdownPanel
            items={agendaDeadlines}
            tasks={tasks}
            isAdmin={isAdmin}
            selectedId={selectedAgendaId}
            onSelectId={setSelectedAgendaId}
            externalAddTrigger={agendaAddTrigger}
            onAdd={onAddAgendaDeadline || (() => {})}
            onUpdate={onUpdateAgendaDeadline || (() => {})}
            onDelete={onDeleteAgendaDeadline || (() => {})}
          />
        </div>
      )}

      {/* Modal Add Task */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-xl border border-slate-200 overflow-hidden text-slate-800 max-h-[90vh] flex flex-col my-auto">
            <div className="bg-slate-50 px-5 py-3.5 border-b border-slate-200 text-slate-900 flex items-center justify-between shrink-0">
              <h3 className="font-bold text-sm">Tambah Tugas Panitia Baru</h3>
              <button onClick={() => setIsTaskModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold p-1 cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleCreateTask} className="p-5 space-y-3.5 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Judul Tugas *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Inspeksi Cetak Sertifikat Gold Foil"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500/50 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Penanggung Jawab (PIC)</label>
                  <input
                    type="text"
                    placeholder="Birril / Majid / Muzammil..."
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500/50 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Prioritas</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/50 focus:outline-none"
                  >
                    <option value="Rendah">Rendah</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Tinggi">Tinggi</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tenggat Waktu (Deadline)</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500/50 focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#00a65a] hover:bg-[#008d4c] text-white rounded-xl text-xs font-extrabold shadow-sm cursor-pointer"
                >
                  Simpan Tugas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Add Inventory */}
      {isInvModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-xl border border-slate-200 overflow-hidden text-slate-800 max-h-[90vh] flex flex-col my-auto">
            <div className="bg-slate-50 px-5 py-3.5 border-b border-slate-200 text-slate-900 flex items-center justify-between shrink-0">
              <h3 className="font-bold text-sm">Tambah Perlengkapan Sie</h3>
              <button onClick={() => setIsInvModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold p-1 cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleCreateInventory} className="p-5 space-y-3.5 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Perlengkapan / Barang *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Map Beludru Emboss Emas"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500/50 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Jumlah</label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500/50 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Satuan</label>
                  <input
                    type="text"
                    placeholder="Pcs / Set / Unit"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500/50 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status Ketersediaan</label>
                <select
                  value={invStatus}
                  onChange={(e) => setInvStatus(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/50 focus:outline-none"
                >
                  <option value="Tersedia">Tersedia</option>
                  <option value="Menunggu Pesanan">Menunggu Pesanan</option>
                  <option value="Perlu Tambah">Perlu Tambah</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsInvModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#00a65a] hover:bg-[#008d4c] text-white rounded-xl text-xs font-extrabold shadow-sm cursor-pointer"
                >
                  Simpan Barang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
