import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { OBJECTS_3D } from '../../data/curriculumData';
import type { Object3DCategory } from '../../types/learning';
import { soundFx } from '../../utils/soundFx';
import ThreeViewport, { type CameraPreset } from '../ThreeViewport';

interface Props {
  initialModelId?: string;
  exploredIds: string[];
  onExploreModel: (id: string) => void;
}

const CATEGORIES: { id: 'semua' | Object3DCategory; label: string }[] = [
  { id: 'semua', label: 'Semua (22)' },
  { id: 'serealia', label: 'Serealia (4)' },
  { id: 'umbi', label: 'Umbi (4)' },
  { id: 'kacang', label: 'Kacang (4)' },
  { id: 'peralatan', label: 'Peralatan (6)' },
  { id: 'produk', label: 'Produk Olahan (4)' },
];

export default function Lab3DView({
  initialModelId = 'jagung',
  exploredIds,
  onExploreModel,
}: Props) {
  const [filter, setFilter] = useState<'semua' | Object3DCategory>('semua');
  const [selectedId, setSelectedId] = useState<string>(initialModelId);
  const [explodeFactor, setExplodeFactor] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [cameraReqKey, setCameraReqKey] = useState<number>(0);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [inspectedPart, setInspectedPart] = useState<{ label: string; detail: string } | null>(null);

  const visibleItems =
    filter === 'semua' ? OBJECTS_3D : OBJECTS_3D.filter((item) => item.category === filter);

  const activeItem = OBJECTS_3D.find((item) => item.id === selectedId) || OBJECTS_3D[0];

  const handleSelectObject = (id: string) => {
    soundFx.playClick();
    setSelectedId(id);
    setExplodeFactor(0);
    setInspectedPart(null);
    onExploreModel(id);
  };

  const handleCameraPreset = (preset: CameraPreset) => {
    soundFx.playClick();
    setCameraPreset(preset);
    setCameraReqKey((k) => k + 1);
  };

  return (
    <section className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-700">
            Aktivitas 01 · Laboratorium 3D Interaktif (Three.js WebGL)
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-stone-900 sm:text-3xl">
            3D Food & Equipment Explorer
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Putar 360°, perbesar tampilan, klik komponen objek, dan geser bedah struktur untuk mempelajari bagian dalamnya.
          </p>
        </div>
        <div className="text-xs text-stone-600">
          Objek Dieksplorasi:{' '}
          <strong className="font-mono text-sm tabular-nums text-emerald-800">
            {exploredIds.length}/{OBJECTS_3D.length}
          </strong>
        </div>
      </div>

      {/* Category Filter Bar + Object Selector Strip */}
      <div className="space-y-3 rounded-2xl border border-[#E4E0D4] bg-white p-4">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                soundFx.playClick();
                setFilter(c.id);
              }}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filter === c.id
                  ? 'bg-stone-900 text-white'
                  : 'bg-[#FAFAF7] text-stone-700 hover:bg-stone-100'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {visibleItems.map((item) => {
            const active = item.id === activeItem.id;
            const visited = exploredIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectObject(item.id)}
                className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : visited
                    ? 'border-emerald-200 bg-emerald-50/50 text-emerald-950 hover:border-emerald-500'
                    : 'border-[#E4E0D4] bg-[#FAFAF7] text-stone-700 hover:bg-white'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 3D Stage + Scientific Info Panel */}
      <div className="grid items-stretch gap-6 lg:grid-cols-12">
        {/* 3D Viewport with Unified Collapsible Bottom Control Dock (Zero Mid-Screen Side Clutter) */}
        <div className="relative overflow-hidden rounded-2xl border border-[#E4E0D4] bg-[#F4F2EB] lg:col-span-7">
          {/* Minimal Top-Left Label (non-obstructive, no backdrop-filter) */}
          <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-xl border border-[#E4E0D4] bg-white/95 px-3 py-2">
            <p className="text-[11px] font-medium text-stone-500">{activeItem.categoryLabel}</p>
            <p className="font-display text-sm font-bold text-stone-900">{activeItem.name}</p>
          </div>

          <div className="h-[380px] w-full sm:h-[480px] lg:h-[540px]">
            <ThreeViewport
              modelId={activeItem.id}
              explodeFactor={explodeFactor}
              autoRotate={autoRotate}
              cameraPreset={cameraPreset}
              cameraRequestKey={cameraReqKey}
              onPartSelect={(part) => {
                soundFx.playClick();
                setInspectedPart(part);
              }}
              fallbackTitle={activeItem.name}
            />
          </div>

          {/* Collapsible Bottom Control Dock (No backdrop-filter over WebGL) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex flex-col items-center px-3">
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              className="pointer-events-auto mb-1.5 inline-flex items-center gap-1 rounded-lg border border-[#E4E0D4] bg-white/95 px-3 py-1 text-[11px] font-semibold text-stone-700 hover:bg-white cursor-pointer"
            >
              {dockCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              <span>{dockCollapsed ? 'Tampilkan Kontrol 3D' : 'Sembunyikan Kontrol'}</span>
            </button>

            {!dockCollapsed && (
              <div className="pointer-events-auto flex w-full max-w-[660px] flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#E4E0D4] bg-white/95 px-3.5 py-2.5 text-xs">
                {/* Camera Presets */}
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'isometric', label: '3D' },
                      { id: 'front', label: 'Depan' },
                      { id: 'top', label: 'Atas' },
                      { id: 'side', label: 'Samping' },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleCameraPreset(p.id)}
                      className={`min-h-[34px] rounded-lg px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                        cameraPreset === p.id
                          ? 'bg-emerald-700 text-white'
                          : 'bg-[#FAFAF7] text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {/* Exploded View Slider if supported */}
                {activeItem.supportsDissection && (
                  <div className="flex flex-1 min-w-[160px] items-center gap-2">
                    <Layers className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <label htmlFor="explode-slider" className="whitespace-nowrap font-semibold text-stone-700">
                      Bedah
                    </label>
                    <input
                      id="explode-slider"
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={explodeFactor}
                      onChange={(e) => setExplodeFactor(Number(e.target.value))}
                      className="w-full accent-emerald-700 cursor-pointer"
                    />
                  </div>
                )}

                {/* Auto-Rotate & Reset */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setAutoRotate((r) => !r);
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E4E0D4] bg-[#FAFAF7] px-2.5 py-1 font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    {autoRotate ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{autoRotate ? 'Jeda' : 'Putar'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExplodeFactor(0);
                      setInspectedPart(null);
                      handleCameraPreset('isometric');
                    }}
                    title="Reset sudut pandang"
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E4E0D4] bg-[#FAFAF7] px-2.5 py-1 font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Scientific Information Panel */}
        <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="border-b border-[#E4E0D4] pb-3">
              <p className="text-xs font-medium text-emerald-700">{activeItem.latinOrSub}</p>
              <h2 className="mt-0.5 font-display text-2xl font-bold text-stone-900">
                {activeItem.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{activeItem.shortDesc}</p>
            </div>

            {/* Clicked Part Inspector Box */}
            <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                <Eye className="h-3.5 w-3.5 text-emerald-700" />
                <span>Inspeksi Bagian Objek (Klik langsung pada model 3D)</span>
              </p>
              {inspectedPart ? (
                <div className="mt-1.5">
                  <p className="text-sm font-bold text-emerald-900">{inspectedPart.label}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-stone-700">{inspectedPart.detail}</p>
                </div>
              ) : (
                <p className="mt-1 text-xs text-stone-500">
                  Klik bagian mana saja pada objek 3D di samping untuk melihat penjelasan komponennya.
                  {activeItem.dissectionHint ? ` ${activeItem.dissectionHint}` : ''}
                </p>
              )}
            </div>

            {/* Physical Characteristics */}
            <div>
              <h3 className="font-display text-sm font-bold text-stone-900">Karakteristik Fisik</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-stone-700">
                {activeItem.physicalCharacteristics.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>

            {/* Nutrients / Function Table */}
            <div>
              <h3 className="font-display text-sm font-bold text-stone-900">
                {activeItem.category === 'peralatan' ? 'Fungsi & Keselamatan K3' : 'Kandungan Gizi Utama'}
              </h3>
              <div className="mt-2 divide-y divide-[#E4E0D4] rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-3">
                {activeItem.nutrients.map((n) => (
                  <div key={n.label} className="py-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-stone-900">{n.label}</span>
                      <span className="font-mono font-semibold tabular-nums text-emerald-800">{n.amount}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-stone-600">{n.role}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Uses */}
            <div>
              <h3 className="font-display text-sm font-bold text-stone-900">Pemanfaatan</h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-700">
                {activeItem.uses.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
