import { useState } from 'react';
import { CheckCircle2, ChefHat, Clock, RotateCcw, ShieldAlert, Utensils } from 'lucide-react';
import { RECIPE_GUIDES } from '../../data/curriculumData';
import type { RecipeGuide } from '../../types/learning';
import { soundFx } from '../../utils/soundFx';
import ThreeViewport from '../ThreeViewport';

interface Props {
  scores: {
    bakwan: number;
    getuk: number;
    sari: number;
  };
  onCompleteRecipe: (recipeId: RecipeGuide['id'], score: number) => void;
}

export default function VirtualCookingLab({ scores, onCompleteRecipe }: Props) {
  const [activeRecipeId, setActiveRecipeId] = useState<RecipeGuide['id']>('bakwan_jagung');
  const [viewMode, setViewMode] = useState<'simulasi' | 'panduan'>('simulasi');

  // Per-recipe step progress state
  const [stepIdx, setStepIdx] = useState(0);
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);
  const [firstTryHits, setFirstTryHits] = useState(0);
  const [hadWrong, setHadWrong] = useState(false);
  const [completed, setCompleted] = useState(false);

  const recipe = RECIPE_GUIDES.find((r) => r.id === activeRecipeId)!;
  const currentStep = recipe.steps[stepIdx];
  const pickedOption = currentStep.options.find((o) => o.id === pickedOptionId);
  const stepSolved = Boolean(pickedOption?.isCorrect);

  const switchRecipe = (id: RecipeGuide['id']) => {
    soundFx.playClick();
    setActiveRecipeId(id);
    setStepIdx(0);
    setPickedOptionId(null);
    setFirstTryHits(0);
    setHadWrong(false);
    setCompleted(false);
  };

  const resetSim = () => {
    soundFx.playClick();
    setStepIdx(0);
    setPickedOptionId(null);
    setFirstTryHits(0);
    setHadWrong(false);
    setCompleted(false);
  };

  const handleChooseOption = (optId: string) => {
    if (stepSolved) return;
    const opt = currentStep.options.find((o) => o.id === optId);
    if (!opt) return;
    setPickedOptionId(optId);

    if (opt.isCorrect) {
      soundFx.playCorrect();
      if (!hadWrong) setFirstTryHits((h) => h + 1);
    } else {
      soundFx.playWrong();
      setHadWrong(true);
    }
  };

  const handleAdvanceStep = () => {
    soundFx.playClick();
    if (stepIdx + 1 < recipe.steps.length) {
      setStepIdx((s) => s + 1);
      setPickedOptionId(null);
      setHadWrong(false);
    } else {
      const score = Math.max(60, Math.round((firstTryHits / recipe.steps.length) * 100));
      setCompleted(true);
      onCompleteRecipe(recipe.id, score);
    }
  };

  const getScoreFor = (id: RecipeGuide['id']) => {
    if (id === 'bakwan_jagung') return scores.bakwan;
    if (id === 'getuk_lindri') return scores.getuk;
    return scores.sari;
  };

  return (
    <div className="space-y-6">
      {/* Recipe Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E4E0D4] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {RECIPE_GUIDES.map((r) => {
            const active = r.id === activeRecipeId;
            const sc = getScoreFor(r.id);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => switchRecipe(r.id)}
                className={`min-h-[44px] rounded-xl border px-4 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-[#E4E0D4] bg-[#FAFAF7] text-stone-800 hover:bg-white'
                }`}
              >
                <div>{r.title}</div>
                <div className={`mt-0.5 font-mono text-[11px] tabular-nums ${active ? 'text-emerald-100' : 'text-stone-500'}`}>
                  {sc > 0 ? `Skor: ${sc}/100` : 'Belum selesai'}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-1">
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setViewMode('simulasi');
            }}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              viewMode === 'simulasi' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Praktik Virtual
          </button>
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setViewMode('panduan');
            }}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              viewMode === 'panduan' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Resep & Takaran Lengkap
          </button>
        </div>
      </div>

      {viewMode === 'panduan' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
              <p className="text-xs font-medium text-emerald-700">{recipe.subtitle}</p>
              <h3 className="mt-1 font-display text-2xl font-bold text-stone-900">{recipe.title}</h3>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-stone-600">
                <span className="inline-flex items-center gap-1">
                  <ChefHat className="h-3.5 w-3.5 text-emerald-700" /> {recipe.mainTechnique}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-amber-700" /> {recipe.duration}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Utensils className="h-3.5 w-3.5 text-stone-700" /> {recipe.yieldPortion}
                </span>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <h4 className="font-display text-sm font-bold text-stone-900">Bahan & Takaran</h4>
                  <ul className="mt-2 divide-y divide-[#E4E0D4] text-sm">
                    {recipe.ingredients.map((ing) => (
                      <li key={ing.name} className="flex items-baseline justify-between gap-2 py-1.5">
                        <span className="text-stone-700">{ing.name}</span>
                        <span className="font-mono text-xs font-semibold tabular-nums text-stone-900 shrink-0">
                          {ing.amount}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-display text-sm font-bold text-stone-900">Peralatan</h4>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-stone-700">
                      {recipe.tools.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-display text-sm font-bold text-stone-900">Persiapan Bahan</h4>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-stone-700">
                      {recipe.preparation.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
              <h4 className="font-display text-base font-bold text-stone-900">Urutan Langkah Pembuatan</h4>
              <ol className="mt-3 space-y-3">
                {recipe.steps.map((s) => (
                  <li key={s.stepNumber} className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-3.5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-stone-900">
                        {s.stepNumber}. {s.title}
                      </span>
                      <span className="text-xs font-medium text-emerald-700">{s.techniqueBadge}</span>
                    </div>
                    <p className="mt-1 text-stone-700">{s.instruction}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-[#E4E0D4] bg-white p-4">
              <p className="text-xs font-semibold text-stone-500">Visualisasi 3D Produk Akhir (Putar 360°)</p>
              <div className="mt-2 h-64 overflow-hidden rounded-xl border border-[#E4E0D4]">
                <ThreeViewport modelId={recipe.model3dId} autoRotate />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-stone-700">
                <strong>Hasil Akhir Ideal:</strong> {recipe.expectedResult}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <h4 className="flex items-center gap-2 font-display text-base font-bold text-amber-950">
                <ShieldAlert className="h-4 w-4 text-amber-700" />
                <span>Prinsip Higiene & Keselamatan Kerja (K3)</span>
              </h4>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-sm text-amber-900">
                {recipe.safetyAndHygiene.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Interactive Cooking Stage */}
          <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E0D4] pb-4">
              <div>
                <p className="text-xs font-medium text-emerald-700">{recipe.subtitle}</p>
                <h3 className="font-display text-xl font-bold text-stone-900">{recipe.title}</h3>
              </div>
              <button
                type="button"
                onClick={resetSim}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4E0D4] bg-[#FAFAF7] px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Ulangi Praktik</span>
              </button>
            </div>

            {/* Progress Stepper */}
            <div className="mt-4 flex items-center gap-2">
              {recipe.steps.map((st, idx) => (
                <div key={st.stepNumber} className="flex flex-1 items-center gap-1">
                  <div
                    className={`h-2 w-full rounded-full transition-colors ${
                      completed || idx < stepIdx
                        ? 'bg-emerald-600'
                        : idx === stepIdx
                        ? 'bg-amber-500'
                        : 'bg-[#E4E0D4]'
                    }`}
                  />
                </div>
              ))}
              <span className="font-mono text-xs font-semibold tabular-nums text-stone-600">
                {completed ? recipe.steps.length : stepIdx + 1}/{recipe.steps.length}
              </span>
            </div>

            {completed ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                  <p className="font-display text-lg font-bold text-emerald-950">
                    Produk {recipe.title} Siap Disajikan!
                  </p>
                  <p className="mt-1 text-sm text-emerald-800">
                    {recipe.expectedResult}
                  </p>
                  <p className="mt-3 text-sm font-semibold text-emerald-900">
                    Skor Praktik Virtual:{' '}
                    <span className="font-mono tabular-nums">
                      {Math.max(60, Math.round((firstTryHits / recipe.steps.length) * 100))}/100
                    </span>
                  </p>
                </div>

                <div className="h-64 overflow-hidden rounded-xl border border-[#E4E0D4]">
                  <ThreeViewport modelId={recipe.model3dId} autoRotate />
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-emerald-800">
                    Tahap {currentStep.stepNumber}: {currentStep.title}
                  </span>
                  <span className="text-stone-500">Teknik: {currentStep.techniqueBadge}</span>
                </div>

                <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-4">
                  <p className="text-sm leading-relaxed text-stone-900">{currentStep.instruction}</p>
                  <p className="mt-2.5 text-xs font-medium text-amber-800">
                    Catatan K3: {currentStep.hseReminder}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-stone-900">{currentStep.questionPrompt}</p>
                  <div className="mt-3 space-y-2.5">
                    {currentStep.options.map((opt) => {
                      const isPicked = pickedOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleChooseOption(opt.id)}
                          className={`flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                            isPicked && opt.isCorrect
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold'
                              : isPicked && !opt.isCorrect
                              ? 'border-red-300 bg-red-50 text-red-900'
                              : 'border-[#E4E0D4] bg-white text-stone-800 hover:border-emerald-600'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {isPicked && opt.isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {pickedOption && (
                  <div
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
                      pickedOption.isCorrect
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                    }`}
                  >
                    <p className="max-w-lg">{pickedOption.feedback}</p>
                    {pickedOption.isCorrect && (
                      <button
                        type="button"
                        onClick={handleAdvanceStep}
                        className="min-h-[42px] rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                      >
                        {stepIdx + 1 < recipe.steps.length ? 'Lanjut Tahap Berikutnya' : 'Lihat Hasil Produk 3D'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Live Visual Station + Quick Ingredients Reference */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5">
              <p className="text-xs font-semibold text-stone-500">Visualisasi Tahapan Proses</p>
              <div className="mt-3 flex h-44 items-center justify-center rounded-xl border border-[#E4E0D4] bg-[#F3F1EA] p-4">
                <CookingStageGraphic
                  recipeId={recipe.id}
                  visualState={completed ? 'plate' : currentStep.visualState}
                />
              </div>
              <p className="mt-3 text-xs text-stone-600">
                Peralatan utama: {recipe.tools.slice(0, 3).join(' · ')}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5">
              <h4 className="font-display text-sm font-bold text-stone-900">Ringkasan Takaran Bahan</h4>
              <ul className="mt-2.5 divide-y divide-[#E4E0D4] text-xs">
                {recipe.ingredients.slice(0, 7).map((ing) => (
                  <li key={ing.name} className="flex justify-between gap-2 py-1.5">
                    <span className="text-stone-700">{ing.name}</span>
                    <span className="font-mono font-semibold tabular-nums text-stone-900">{ing.amount}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CookingStageGraphic({
  recipeId,
  visualState,
}: {
  recipeId: RecipeGuide['id'];
  visualState: string;
}) {
  const accent =
    recipeId === 'bakwan_jagung' ? '#D97706' : recipeId === 'getuk_lindri' ? '#16A34A' : '#0F766E';
  const labelMap: Record<string, string> = {
    prep: 'Persiapan & Pencucian Bahan',
    mix: 'Pencampuran / Penghalusan',
    heat: 'Pemanasan Media Pengolahan',
    cook: 'Proses Pemasakan Utama',
    filter: 'Penyaringan Sari Halus',
    shape: 'Pewarnaan & Pencetakan',
    plate: 'Penyajian Higienis Siap Santap',
  };

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <svg viewBox="0 0 180 96" className="h-24 w-44" aria-hidden="true">
        {visualState === 'prep' && (
          <>
            <rect x="30" y="54" width="120" height="14" rx="4" fill="#B45309" />
            <circle cx="70" cy="44" r="12" fill={accent} />
            <circle cx="102" cy="44" r="12" fill="#FACC15" />
            <path d="M126 24 L152 46 L146 52 L120 30 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
          </>
        )}
        {(visualState === 'mix' || visualState === 'shape') && (
          <>
            <path d="M40 40 Q90 88 140 40 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="2.5" />
            <ellipse cx="90" cy="40" rx="46" ry="9" fill={accent} opacity="0.85" />
            <line x1="90" y1="14" x2="108" y2="42" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
        {(visualState === 'heat' || visualState === 'cook') && (
          <>
            <rect x="44" y="28" width="92" height="42" rx="6" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" />
            <ellipse cx="90" cy="34" rx="40" ry="7" fill={recipeId === 'bakwan_jagung' ? '#FACC15' : '#BAE6FD'} />
            <path d="M62 82 Q90 68 118 82" fill="none" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
        {visualState === 'filter' && (
          <>
            <ellipse cx="90" cy="34" rx="42" ry="8" fill="none" stroke="#475569" strokeWidth="3" />
            <path d="M52 36 Q90 66 128 36" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
            <line x1="90" y1="54" x2="90" y2="78" stroke="#15803D" strokeWidth="4" strokeLinecap="round" strokeDasharray="4 4" />
            <rect x="68" y="72" width="44" height="18" rx="4" fill="#DCFCE7" stroke="#15803D" strokeWidth="2" />
          </>
        )}
        {visualState === 'plate' && (
          <>
            <ellipse cx="90" cy="64" rx="56" ry="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
            <circle cx="75" cy="54" r="14" fill={accent} />
            <circle cx="105" cy="54" r="14" fill="#FACC15" />
            <circle cx="90" cy="44" r="14" fill={accent} />
          </>
        )}
      </svg>
      <span className="text-xs font-semibold text-stone-800">{labelMap[visualState] || 'Proses Pengolahan'}</span>
    </div>
  );
}
