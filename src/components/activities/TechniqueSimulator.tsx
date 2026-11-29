import { useState } from 'react';
import { CheckCircle2, Flame, Droplets, Sparkles, RotateCcw } from 'lucide-react';
import { COOKING_TECHNIQUES } from '../../data/curriculumData';
import type { TechniqueGroup } from '../../types/learning';
import { soundFx } from '../../utils/soundFx';

interface TechChallenge {
  id: string;
  scenario: string;
  targetIngredient: string;
  goalProduct: string;
  correctTechniqueId: string;
  options: string[];
  explanation: string;
}

const CHALLENGES: TechChallenge[] = [
  {
    id: 'tc_1',
    scenario: 'Kamu ingin membuat Getuk Lindri dari singkong kupas agar teksturnya empuk, lembut, dan vitaminnya tetap terjaga tanpa terendam air.',
    targetIngredient: 'Singkong Kupas',
    goalProduct: 'Getuk Lindri Pelangi',
    correctTechniqueId: 'steaming',
    options: ['steaming', 'deep_frying', 'grilling', 'roasting'],
    explanation: 'Steaming (mengukus) mematangkan singkong dengan uap air panas ±100°C sehingga empuk merata dan siap dihaluskan.',
  },
  {
    id: 'tc_2',
    scenario: 'Adonan jagung manis pipil, tepung terigu, dan tepung beras akan diolah menjadi Bakwan Jagung yang renyah keemasan di seluruh permukaannya.',
    targetIngredient: 'Jagung Manis Pipil + Adonan',
    goalProduct: 'Bakwan Jagung Renyah',
    correctTechniqueId: 'deep_frying',
    options: ['boiling', 'deep_frying', 'au_bain_marie', 'fermentasi'],
    explanation: 'Deep frying merendam adonan dalam minyak panas (170–185°C) sehingga permukaan luar langsung renyah kuning keemasan.',
  },
  {
    id: 'tc_3',
    scenario: 'Untuk membuat Sari Kacang Hijau Jahe, kacang hijau yang telah direndam perlu dimasak dalam air bersama daun pandan dan jahe hingga pecah lunak.',
    targetIngredient: 'Kacang Hijau',
    goalProduct: 'Sari Kacang Hijau Jahe',
    correctTechniqueId: 'boiling',
    options: ['boiling', 'baking', 'grilling', 'penepungan'],
    explanation: 'Boiling (merebus) pada suhu 100°C dalam cairan melunakkan biji kacang hijau sekaligus mengekstrak sari dan aroma jahe-pandan.',
  },
  {
    id: 'tc_4',
    scenario: 'Biji kedelai rebus diinokulasi dengan kapang Rhizopus oligosporus lalu diperam agar terikat miselium putih yang kaya protein mudah cerna.',
    targetIngredient: 'Kedelai Rebus',
    goalProduct: 'Tempe Kedelai',
    correctTechniqueId: 'fermentasi',
    options: ['blanching', 'sauteing', 'fermentasi', 'roasting'],
    explanation: 'Fermentasi memanfaatkan mikroorganisme baik untuk membentuk tempe dan meningkatkan daya cerna protein kedelai.',
  },
  {
    id: 'tc_5',
    scenario: 'Kacang tanah kupas ingin diolah menjadi camilan gurih renyah tanpa tambahan minyak goreng agar lebih kering dan kulit arinya mudah terkelupas.',
    targetIngredient: 'Kacang Tanah',
    goalProduct: 'Kacang Sangrai Bumbu',
    correctTechniqueId: 'roasting',
    options: ['boiling', 'steaming', 'roasting', 'au_bain_marie'],
    explanation: 'Roasting (menyangrai/memanggang kering) memanaskan biji secara merata tanpa minyak atau air sehingga gurih dan renyah.',
  },
  {
    id: 'tc_6',
    scenario: 'Singkong hasil panen melimpah ingin dijadikan bahan setengah jadi berbentuk butiran halus kering agar tahan disimpan 6–12 bulan.',
    targetIngredient: 'Singkong / Jagung / Beras',
    goalProduct: 'Tepung Tapioka / Mocaf',
    correctTechniqueId: 'penepungan',
    options: ['penepungan', 'shallow_frying', 'stewing', 'grilling'],
    explanation: 'Penepungan (pengeringan & penggilingan) menurunkan kadar air secara drastis untuk memperpanjang masa simpan bahan pangan.',
  },
];

interface Props {
  bestScore?: number;
  onCompleteScore?: (score: number) => void;
}

export default function TechniqueSimulator({ bestScore = 0, onCompleteScore }: Props) {
  const [mode, setMode] = useState<'explore' | 'challenge'>('explore');
  const [groupFilter, setGroupFilter] = useState<TechniqueGroup>('panas_basah');
  const [selectedTechId, setSelectedTechId] = useState<string>('boiling');

  // Challenge state
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [wrongTried, setWrongTried] = useState(false);
  const [challengeDone, setChallengeDone] = useState(false);

  const filteredTechniques = COOKING_TECHNIQUES.filter((t) => t.group === groupFilter);
  const activeTech = COOKING_TECHNIQUES.find((t) => t.id === selectedTechId) || COOKING_TECHNIQUES[0];

  const currentChallenge = CHALLENGES[step];
  const challengeCorrect = picked === currentChallenge.correctTechniqueId;

  const handleGroupChange = (g: TechniqueGroup) => {
    soundFx.playClick();
    setGroupFilter(g);
    const first = COOKING_TECHNIQUES.find((t) => t.group === g);
    if (first) setSelectedTechId(first.id);
  };

  const handlePickChallenge = (techId: string) => {
    if (challengeCorrect) return;
    setPicked(techId);
    if (techId === currentChallenge.correctTechniqueId) {
      soundFx.playCorrect();
      if (!wrongTried) setFirstTryCorrect((c) => c + 1);
    } else {
      soundFx.playWrong();
      setWrongTried(true);
    }
  };

  const handleNextChallenge = () => {
    soundFx.playClick();
    if (step + 1 < CHALLENGES.length) {
      setStep((s) => s + 1);
      setPicked(null);
      setWrongTried(false);
    } else {
      const score = Math.max(60, Math.round((firstTryCorrect / CHALLENGES.length) * 100));
      setChallengeDone(true);
      onCompleteScore?.(score);
    }
  };

  const resetChallenge = () => {
    soundFx.playClick();
    setStep(0);
    setPicked(null);
    setFirstTryCorrect(0);
    setWrongTried(false);
    setChallengeDone(false);
  };

  return (
    <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E0D4] pb-4">
        <div>
          <p className="text-xs font-medium text-emerald-700">Aktivitas 04 · Cooking Technique Simulator</p>
          <h3 className="mt-1 font-display text-xl font-bold text-stone-900">
            Simulasi Teknik Pengolahan Pangan
          </h3>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-1">
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setMode('explore');
            }}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'explore' ? 'bg-emerald-700 text-white' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Eksplorasi 15 Teknik
          </button>
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setMode('challenge');
            }}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'challenge' ? 'bg-emerald-700 text-white' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Simulasi Pilih Teknik {bestScore > 0 ? `(${bestScore})` : ''}
          </button>
        </div>
      </div>

      {mode === 'explore' ? (
        <div className="mt-5">
          {/* Category Segmented Tabs */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'panas_basah', label: 'Panas Basah (5)' },
                { id: 'panas_kering', label: 'Panas Kering (6)' },
                { id: 'tambahan', label: 'Teknik Tambahan (4)' },
              ] as const
            ).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => handleGroupChange(g.id)}
                className={`min-h-[40px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  groupFilter === g.id
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                    : 'border-[#E4E0D4] bg-[#FAFAF7] text-stone-700 hover:bg-white'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-12">
            {/* Technique selector list */}
            <div className="flex flex-col gap-2 lg:col-span-4">
              {filteredTechniques.map((tech) => {
                const active = tech.id === activeTech.id;
                return (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setSelectedTechId(tech.id);
                    }}
                    className={`flex min-h-[48px] items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                      active
                        ? 'border-emerald-700 bg-emerald-700 text-white font-semibold'
                        : 'border-[#E4E0D4] bg-[#FAFAF7] text-stone-800 hover:bg-white'
                    }`}
                  >
                    <span>{tech.name}</span>
                    <span className={`font-mono text-xs tabular-nums ${active ? 'text-emerald-100' : 'text-stone-500'}`}>
                      {tech.temperatureRange.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Interactive SVG Process Visualizer + Detail */}
            <div className="rounded-2xl border border-[#E4E0D4] bg-[#FAFAF7] p-5 lg:col-span-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-stone-500">{activeTech.groupLabel}</p>
                  <h4 className="mt-0.5 font-display text-2xl font-bold text-stone-900">
                    {activeTech.name}
                  </h4>
                </div>
                <div className="rounded-xl border border-[#E4E0D4] bg-white px-3.5 py-2 text-right">
                  <p className="text-[11px] text-stone-500">Suhu / Kondisi</p>
                  <p className="font-mono text-sm font-bold tabular-nums text-stone-900">
                    {activeTech.temperatureRange}
                  </p>
                </div>
              </div>

              {/* Animated Process Visual Stage */}
              <div className="mt-4 flex flex-col items-center justify-between gap-5 rounded-xl border border-[#E4E0D4] bg-white p-5 sm:flex-row">
                <div className="flex h-36 w-full max-w-[220px] items-center justify-center rounded-xl bg-[#F3F1EA] p-3">
                  <TechniqueProcessSVG group={activeTech.group} techId={activeTech.id} />
                </div>
                <div className="flex-1 space-y-3 text-sm">
                  <div>
                    <p className="text-xs font-semibold text-stone-500">Media Penghantar Panas / Proses</p>
                    <p className="font-medium text-stone-900">{activeTech.heatMedium}</p>
                  </div>
                  <p className="leading-relaxed text-stone-700">{activeTech.description}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E4E0D4] bg-white p-3.5">
                  <p className="text-xs font-semibold text-stone-500">Bahan Pangan Cocok</p>
                  <p className="mt-1 text-sm text-stone-800">{activeTech.suitableIngredients.join(' · ')}</p>
                </div>
                <div className="rounded-xl border border-[#E4E0D4] bg-white p-3.5">
                  <p className="text-xs font-semibold text-stone-500">Contoh Produk Olahan</p>
                  <p className="mt-1 text-sm text-stone-800">{activeTech.exampleProducts.join(' · ')}</p>
                </div>
              </div>

              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900">
                <strong>Tips Keberhasilan & K3:</strong> {activeTech.keyTip}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5">
          {challengeDone ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <p className="font-display text-xl font-bold text-emerald-950">
                Simulasi Pemilihan Teknik Selesai!
              </p>
              <p className="mt-2 text-sm text-emerald-800">
                Ketepatan percobaan pertama:{' '}
                <span className="font-mono font-bold tabular-nums">{firstTryCorrect}/{CHALLENGES.length}</span> · Skor:{' '}
                <span className="font-mono font-bold tabular-nums">
                  {Math.max(60, Math.round((firstTryCorrect / CHALLENGES.length) * 100))}/100
                </span>
              </p>
              <button
                type="button"
                onClick={resetChallenge}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Ulangi Simulasi</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>
                  Bahan: <strong className="text-stone-800">{currentChallenge.targetIngredient}</strong> · Target:{' '}
                  <strong className="text-emerald-800">{currentChallenge.goalProduct}</strong>
                </span>
                <span className="font-mono tabular-nums">Skenario {step + 1}/{CHALLENGES.length}</span>
              </div>

              <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-4 text-sm leading-relaxed text-stone-800">
                {currentChallenge.scenario}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {currentChallenge.options.map((optId) => {
                  const tech = COOKING_TECHNIQUES.find((t) => t.id === optId)!;
                  const isPicked = picked === optId;
                  const isRight = optId === currentChallenge.correctTechniqueId;
                  return (
                    <button
                      key={optId}
                      type="button"
                      onClick={() => handlePickChallenge(optId)}
                      className={`flex min-h-[54px] items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                        isPicked && isRight
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold'
                          : isPicked && !isRight
                          ? 'border-red-300 bg-red-50 text-red-900'
                          : 'border-[#E4E0D4] bg-white text-stone-800 hover:border-emerald-600'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold">{tech.name}</p>
                        <p className="text-xs text-stone-500">{tech.groupLabel} · {tech.temperatureRange}</p>
                      </div>
                      {isPicked && isRight && <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {picked && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
                    challengeCorrect
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  <p className="max-w-2xl">
                    {challengeCorrect
                      ? currentChallenge.explanation
                      : 'Teknik ini kurang sesuai dengan tujuan tekstur atau sifat bahan. Cek media penghantar panasnya dan coba pilihan lain!'}
                  </p>
                  {challengeCorrect && (
                    <button
                      type="button"
                      onClick={handleNextChallenge}
                      className="min-h-[42px] rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                    >
                      {step + 1 < CHALLENGES.length ? 'Skenario Berikutnya' : 'Selesai & Lihat Skor'}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TechniqueProcessSVG({ group, techId }: { group: TechniqueGroup; techId: string }) {
  if (group === 'panas_basah') {
    return (
      <div className="flex flex-col items-center gap-2 text-sky-700">
        <Droplets className="h-6 w-6" />
        <svg viewBox="0 0 140 86" className="h-20 w-32" aria-label="Ilustrasi proses panas basah">
          {/* Steam / bubbles */}
          <circle cx="48" cy="24" r="4" fill="#38BDF8" opacity="0.7" />
          <circle cx="70" cy="16" r="5" fill="#0284C7" opacity="0.75" />
          <circle cx="92" cy="24" r="4" fill="#38BDF8" opacity="0.7" />
          {/* Pot */}
          <rect x="28" y="34" width="84" height="38" rx="6" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
          <rect x="33" y="42" width="74" height="24" rx="3" fill={techId === 'steaming' ? '#E0F2FE' : '#7DD3FC'} />
          {techId === 'steaming' && (
            <line x1="33" y1="52" x2="107" y2="52" stroke="#475569" strokeWidth="2" strokeDasharray="4 3" />
          )}
          {/* Flame */}
          <path d="M55 78 Q70 68 85 78" fill="none" stroke="#EA580C" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
        <span className="text-[11px] font-semibold text-sky-900">Media Air / Uap Panas</span>
      </div>
    );
  }
  if (group === 'panas_kering') {
    return (
      <div className="flex flex-col items-center gap-2 text-amber-700">
        <Flame className="h-6 w-6" />
        <svg viewBox="0 0 140 86" className="h-20 w-32" aria-label="Ilustrasi proses panas kering">
          {techId === 'baking' ? (
            <>
              <rect x="26" y="18" width="88" height="54" rx="6" fill="#475569" stroke="#1E293B" strokeWidth="2.5" />
              <rect x="36" y="28" width="68" height="34" rx="3" fill="#FEF3C7" />
              <path d="M44 48 Q70 36 96 48" fill="#D97706" />
            </>
          ) : (
            <>
              <path d="M22 40 Q70 78 118 40 Z" fill="#334155" />
              <ellipse cx="70" cy="40" rx="44" ry="8" fill={techId === 'roasting' ? '#92400E' : '#FACC15'} opacity="0.85" />
              <circle cx="58" cy="36" r="7" fill="#D97706" />
              <circle cx="80" cy="37" r="7" fill="#D97706" />
              <path d="M52 76 Q70 64 88 76" fill="none" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
            </>
          )}
        </svg>
        <span className="text-[11px] font-semibold text-amber-900">Suhu Tinggi Tanpa Air</span>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-2 text-emerald-700">
      <Sparkles className="h-6 w-6" />
      <svg viewBox="0 0 140 86" className="h-20 w-32" aria-label="Ilustrasi teknik tambahan">
        <rect x="34" y="24" width="72" height="44" rx="8" fill="#ECFDF5" stroke="#15803D" strokeWidth="2.5" />
        <circle cx="54" cy="46" r="8" fill="#86EFAC" />
        <circle cx="70" cy="46" r="8" fill="#34D399" />
        <circle cx="86" cy="46" r="8" fill="#10B981" />
      </svg>
      <span className="text-[11px] font-semibold text-emerald-900">Transformasi Struktur / Biologis</span>
    </div>
  );
}
