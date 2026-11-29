import {
  Award,
  BookOpen,
  Box,
  Calculator,
  CheckCircle2,
  ChefHat,
  ClipboardCheck,
  Compass,
  Flame,
  HelpCircle,
} from 'lucide-react';
import { BADGES, MODULE_METADATA } from '../../data/curriculumData';
import type { AppRoute, StudentProgress } from '../../types/learning';

interface Props {
  progress: StudentProgress;
  overallPercent: number;
  onNavigate: (route: AppRoute) => void;
  onOpenModule: (moduleId: number) => void;
}

export default function DashboardView({
  progress,
  overallPercent,
  onNavigate,
  onOpenModule,
}: Props) {
  const quickMenus: {
    route: AppRoute;
    title: string;
    desc: string;
    metric: string;
    icon: typeof Box;
  }[] = [
    {
      route: 'intro',
      title: 'Petunjuk & Tujuan Belajar',
      desc: 'Identitas media, 9 capaian pembelajaran, dan cara interaksi 3D.',
      metric: 'Panduan Lengkap',
      icon: HelpCircle,
    },
    {
      route: 'diagnostic',
      title: 'Asesmen Diagnostik Awal',
      desc: 'Uji kesiapan pengetahuan awalmu sebelum masuk ke modul.',
      metric: progress.diagnosticDone ? `Skor ${progress.diagnosticScore}/100` : '5 Soal Awal',
      icon: Compass,
    },
    {
      route: 'lab3d',
      title: 'Laboratorium 3D Pangan',
      desc: 'Putar 360°, zoom, dan bedah struktur 22 model 3D bahan, alat, dan produk.',
      metric: `${progress.explored3DIds.length}/22 Dieksplorasi`,
      icon: Box,
    },
    {
      route: 'simulator',
      title: 'Simulasi Teknik Pengolahan',
      desc: 'Bandingkan 15 teknik panas basah, panas kering, dan tambahan secara visual.',
      metric:
        progress.activityScores.techniqueSim > 0
          ? `Skor ${progress.activityScores.techniqueSim}/100`
          : '15 Teknik',
      icon: Flame,
    },
    {
      route: 'cooking_lab',
      title: 'Praktik Masak Virtual',
      desc: 'Simulasi Bakwan Jagung, Getuk Lindri Pelangi, dan Sari Kacang Hijau Jahe.',
      metric: `${
        [
          progress.activityScores.cookingBakwan,
          progress.activityScores.cookingGetuk,
          progress.activityScores.cookingSari,
        ].filter((s) => s > 0).length
      }/3 Resep`,
      icon: ChefHat,
    },
    {
      route: 'foodpreneur',
      title: 'Tantangan Kewirausahaan',
      desc: 'Rancang produk inovatif, kemasan food-grade, hitung HPP, dan pemasaran.',
      metric:
        progress.activityScores.foodpreneur > 0
          ? `Skor ${progress.activityScores.foodpreneur}/100`
          : 'Kalkulator HPP',
      icon: Calculator,
    },
    {
      route: 'evaluation',
      title: 'Evaluasi Akhir Otomatis',
      desc: '5 soal evaluasi inti Kurikulum Merdeka + 5 soal analisis terapan.',
      metric: progress.evaluationDone ? `Nilai ${progress.evaluationScore}/100` : '10 Soal',
      icon: ClipboardCheck,
    },
    {
      route: 'results',
      title: 'Hasil Belajar & Lencana',
      desc: 'Pantau rekap nilai semua aktivitas, pencapaian lencana, dan refleksi diri.',
      metric: `${progress.unlockedBadges.length}/${BADGES.length} Lencana`,
      icon: Award,
    },
  ];

  return (
    <section className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header Progress Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
        <div>
          <p className="text-xs font-medium text-emerald-700">
            Menu Utama · {progress.studentName ? `Halo, ${progress.studentName}` : 'Peserta Didik Kelas VIII'}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-stone-900 sm:text-3xl">
            Dasbor Belajar Prakarya Pengolahan
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Ikuti alur dari Tes Diagnostik, Modul 1–6, Laboratorium 3D, Simulasi, hingga Evaluasi Akhir.
          </p>
        </div>

        <div className="min-w-[220px] rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-4">
          <div className="flex items-center justify-between text-xs text-stone-600">
            <span>Progres Keseluruhan</span>
            <span className="font-mono text-sm font-bold tabular-nums text-emerald-800">
              {overallPercent}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E4E0D4]">
            <div
              className="h-full bg-emerald-700 transition-transform"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-stone-500">
            {progress.completedModules.length}/6 modul · {progress.unlockedBadges.length}/{BADGES.length} lencana
          </p>
        </div>
      </div>

      {/* 6 Learning Modules Grid */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-stone-900">
            Enam Modul Pembelajaran Terpadu
          </h2>
          <button
            type="button"
            onClick={() => onOpenModule(1)}
            className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
          >
            Buka Semua Modul →
          </button>
        </div>

        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULE_METADATA.map((mod) => {
            const done = progress.completedModules.includes(mod.id);
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onOpenModule(mod.id)}
                className="group flex flex-col justify-between rounded-2xl border border-[#E4E0D4] bg-white p-5 text-left transition-colors hover:border-emerald-700 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                    <span>
                      {mod.code} · {mod.jp}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Selesai
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-stone-900 group-hover:text-emerald-800">
                    {mod.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{mod.summary}</p>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{done ? 'Buka Kembali Modul' : 'Pelajari Modul'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Stations */}
      <div>
        <h2 className="font-display text-lg font-bold text-stone-900">
          Laboratorium 3D, Simulasi & Evaluasi
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickMenus.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className="flex flex-col justify-between rounded-2xl border border-[#E4E0D4] bg-white p-4 text-left transition-colors hover:border-emerald-700 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3F1EA] text-emerald-800">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-stone-500">
                      {item.metric}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-sm font-bold text-stone-900">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
