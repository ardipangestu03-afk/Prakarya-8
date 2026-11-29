import { ArrowLeft, ArrowRight, BookOpen, Box, CheckCircle2, Compass, HelpCircle } from 'lucide-react';
import { LEARNING_IDENTITY, LEARNING_OBJECTIVES } from '../../data/curriculumData';
import type { AppRoute } from '../../types/learning';

interface Props {
  onNavigate: (route: AppRoute) => void;
}

const USAGE_STEPS = [
  {
    title: '1. Mulai dengan Tes Diagnostik',
    detail: 'Kerjakan 5 pertanyaan singkat di awal untuk memetakan pengetahuan awalmu tentang bahan pangan.',
  },
  {
    title: '2. Pelajari 6 Modul & Eksplorasi 3D',
    detail: 'Buka setiap modul secara bertahap. Gunakan Laboratorium 3D untuk memutar 360°, memperbesar, dan membedah struktur bahan serta alat.',
  },
  {
    title: '3. Lakukan Simulasi & Praktik Virtual',
    detail: 'Uji pemahaman lewat permainan klasifikasi, detektif gizi, simulator teknik pengolahan, puzzle K3, dan 3 resep praktik virtual.',
  },
  {
    title: '4. Rancang Usaha & Kerjakan Evaluasi',
    detail: 'Hitung HPP produk kreatifmu pada Tantangan Kewirausahaan, lalu selesaikan Evaluasi Akhir untuk meraih lencana pencapaian.',
  },
];

export default function IntroGuideView({ onNavigate }: Props) {
  return (
    <section className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-700">Tahap 02 & 04 · Identitas Media & Petunjuk Penggunaan</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-stone-900 sm:text-3xl">
            Pengantar Pembelajaran & Panduan Aktivitas
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('welcome')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#E4E0D4] bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            <span>Buka Menu Utama</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Identity Summary Strip */}
      <div className="grid gap-3 rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:grid-cols-3 lg:grid-cols-6">
        <div>
          <p className="text-[11px] text-stone-500">Mata Pelajaran</p>
          <p className="mt-0.5 text-sm font-semibold text-stone-900">{LEARNING_IDENTITY.subject}</p>
        </div>
        <div>
          <p className="text-[11px] text-stone-500">Aspek</p>
          <p className="mt-0.5 text-sm font-semibold text-stone-900">{LEARNING_IDENTITY.aspect}</p>
        </div>
        <div>
          <p className="text-[11px] text-stone-500">Jenjang / Kelas</p>
          <p className="mt-0.5 text-sm font-semibold text-stone-900">
            {LEARNING_IDENTITY.level} · {LEARNING_IDENTITY.grade}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-stone-500">Alokasi Waktu</p>
          <p className="mt-0.5 text-sm font-semibold text-stone-900">{LEARNING_IDENTITY.duration}</p>
        </div>
        <div>
          <p className="text-[11px] text-stone-500">Kurikulum</p>
          <p className="mt-0.5 text-sm font-semibold text-stone-900">{LEARNING_IDENTITY.curriculum}</p>
        </div>
        <div>
          <p className="text-[11px] text-stone-500">Sasaran Usia</p>
          <p className="mt-0.5 text-sm font-semibold text-stone-900">{LEARNING_IDENTITY.targetAge}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 9 Learning Objectives */}
        <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-emerald-700" />
            <h2 className="font-display text-lg font-bold text-stone-900">
              Capaian & 9 Tujuan Pembelajaran
            </h2>
          </div>
          <p className="mt-2 text-sm text-stone-600">
            Setelah mengikuti seluruh aktivitas pada media ini dengan pendekatan <em>Learning by Doing</em>,
            kamu diharapkan mampu:
          </p>
          <ol className="mt-4 space-y-2.5">
            {LEARNING_OBJECTIVES.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-stone-800">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F3F1EA] font-mono text-xs font-bold tabular-nums text-stone-700">
                  {idx + 1}
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Usage Guide & 3D Interaction Manual */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-amber-700" />
              <h2 className="font-display text-lg font-bold text-stone-900">Petunjuk Penggunaan</h2>
            </div>
            <div className="mt-4 space-y-3">
              {USAGE_STEPS.map((st) => (
                <div key={st.title} className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-3.5">
                  <p className="text-sm font-semibold text-stone-900">{st.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">{st.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-emerald-950">
              <Box className="h-4 w-4 text-emerald-700" />
              <span>Cara Menggunakan Objek 3D</span>
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-emerald-900">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span><strong>Putar 360°:</strong> Seret layar dengan mouse atau satu jari.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span><strong>Perbesar / Perkecil (Zoom):</strong> Gulir roda mouse atau cubit dengan dua jari.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span><strong>Bedah Struktur:</strong> Geser slider Bedah Struktur pada kontrol bawah untuk melihat bagian dalam objek.</span>
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('diagnostic')}
                className="min-h-[42px] flex-1 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Lanjut ke Tes Diagnostik
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100/50 cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
