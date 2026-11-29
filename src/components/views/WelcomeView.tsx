import { ArrowRight, Box, Compass } from 'lucide-react';
import type { AppRoute } from '../../types/learning';
import Hero3DStage from '../Hero3DStage';

interface Props {
  studentName: string;
  onChangeName: (name: string) => void;
  onNavigate: (route: AppRoute) => void;
  onQuickInspect3D: (modelId: string) => void;
}

export default function WelcomeView({
  studentName,
  onChangeName,
  onNavigate,
  onQuickInspect3D,
}: Props) {
  return (
    <section className="relative overflow-hidden min-h-[calc(100vh-116px)] flex items-center">
      {/* Full-bleed Looping Video Background */}
      <video
        src="/assets/aistudio/Background_MPI_Prakarya_Pengolahan_f1254943.mp4"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Measured contrast scrim so foreground typography stays WCAG AA crisp while food perimeter remains visible */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FAFAF7]/90 via-[#FAFAF7]/80 to-[#FAFAF7]/65"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          {/* Left: Editorial Welcome & Student Identity */}
          <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wide text-emerald-800">
                Prakarya Pengolahan · SMP/MTs Kelas VIII · 4 Pertemuan (8 JP)
              </p>
              <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-stone-900 sm:text-5xl [text-wrap:balance]">
                SEREALIA, UMBI DAN KACANG UNTUK KITA
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-stone-700">
                Laboratorium pembelajaran pangan digital interaktif. Jelajahi struktur bahan pangan dalam
                tampilan 3D, kuasai teknik pengolahan panas basah dan kering, praktik memasak virtual, hingga
                merancang produk wirausaha pangan kreatif.
              </p>
            </div>

            <div className="max-w-md space-y-3 rounded-2xl border border-[#E4E0D4] bg-white p-5 shadow-sm">
              <label htmlFor="welcome-name" className="block text-xs font-semibold text-stone-700">
                Nama Peserta Didik (tersimpan otomatis di perangkat ini)
              </label>
              <input
                id="welcome-name"
                type="text"
                value={studentName}
                onChange={(e) => onChangeName(e.target.value)}
                placeholder="Tuliskan namamu, misal: Ardi Kelas 8A"
                className="min-h-[44px] w-full rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-3.5 text-sm text-stone-900 placeholder:text-stone-400"
              />
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('intro')}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition-colors cursor-pointer"
                >
                  <span>Mulai Belajar</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('lab3d')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-4 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <Box className="h-4 w-4 text-emerald-700" />
                  <span>Masuk Lab 3D</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-700">
              <span>22 Model 3D Interaktif</span>
              <span aria-hidden="true">·</span>
              <span>6 Modul Kurikulum Merdeka</span>
              <span aria-hidden="true">·</span>
              <span>3 Simulasi Memasak Virtual</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Langsung ke Menu Utama</span>
              </button>
            </div>
          </div>

          {/* Right: Interactive 3D Hero Stage */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-[#E4E0D4] bg-[#F2EFE6] shadow-sm lg:col-span-6">
            <div className="relative h-[340px] w-full sm:h-[420px] lg:h-[470px]">
              <Hero3DStage onSelectGroup={onQuickInspect3D} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E0D4] bg-white px-4 py-3 text-xs text-stone-600">
              <span>Seret untuk memutar 360° · Cubit atau gulir untuk zoom · Klik bahan untuk detail 3D</span>
              <span className="font-mono font-medium text-emerald-800">Jagung · Beras · Singkong · Kacang Hijau</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
