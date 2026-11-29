import { useState } from 'react';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import type { AppRoute } from '../types/learning';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  muted: boolean;
  onToggleMute: () => void;
  overallPercent: number;
}

const NAV_LINKS: { route: AppRoute; label: string }[] = [
  { route: 'dashboard', label: 'Beranda' },
  { route: 'modules', label: 'Modul Materi' },
  { route: 'lab3d', label: 'Lab 3D' },
  { route: 'cooking_lab', label: 'Praktik Masak' },
  { route: 'evaluation', label: 'Evaluasi' },
];

export default function Navbar({
  currentRoute,
  onNavigate,
  muted,
  onToggleMute,
  overallPercent,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E0D4] bg-[#FAFAF7]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('welcome')}
          className="font-display text-base font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 hover:text-emerald-800 transition-colors cursor-pointer"
        >
          Serealia, Umbi & Kacang
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-stone-600" aria-label="Navigasi Utama">
          {NAV_LINKS.map((item) => {
            const active =
              currentRoute === item.route ||
              (item.route === 'dashboard' && currentRoute === 'intro');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'font-semibold text-emerald-800'
                    : 'hover:text-stone-900'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-emerald-700" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Aktifkan suara umpan balik' : 'Bisukan suara umpan balik'}
            title={muted ? 'Suara Mati' : 'Suara Aktif'}
            className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E0D4] bg-white text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => handleNav('results')}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Hasil Belajar</span>
            <span className="font-mono tabular-nums text-emerald-100">{overallPercent}%</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E4E0D4] bg-white text-stone-700 lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E4E0D4] bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {[
              ...NAV_LINKS,
              { route: 'intro' as AppRoute, label: 'Petunjuk & Tujuan' },
              { route: 'simulator' as AppRoute, label: 'Simulasi Teknik' },
              { route: 'foodpreneur' as AppRoute, label: 'Kewirausahaan' },
              { route: 'results' as AppRoute, label: `Hasil Belajar (${overallPercent}%)` },
            ].map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                  currentRoute === item.route
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-stone-700 hover:bg-stone-50'
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={onToggleMute}
              className="mt-2 flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E4E0D4] px-3 text-sm text-stone-700 cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{muted ? 'Suara Umpan Balik: Mati' : 'Suara Umpan Balik: Aktif'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
