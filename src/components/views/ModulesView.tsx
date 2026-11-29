import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  ClipboardCheck,
} from 'lucide-react';
import { SUBMODULE_CHECKPOINTS } from '../../data/checkpointsData';
import {
  DIAGNOSTIC_QUESTIONS,
  EVALUATION_QUESTIONS,
  GROUP_DEFINITIONS,
  HALF_FINISHED_BENEFITS,
  MODULE_METADATA,
  OBJECTS_3D,
  PRODUCT_EXAMPLES,
  PRODUCTION_STAGES,
} from '../../data/curriculumData';
import type {
  AppRoute,
  FoodpreneurPlan,
  RecipeGuide,
  StudentProgress,
  SubModuleCheckpoint,
} from '../../types/learning';
import { soundFx } from '../../utils/soundFx';
import FoodClassificationGame from '../activities/FoodClassificationGame';
import FoodpreneurChallenge from '../activities/FoodpreneurChallenge';
import NutritionDetectiveGame from '../activities/NutritionDetectiveGame';
import ProductionPuzzleGame from '../activities/ProductionPuzzleGame';
import QuizPanel from '../activities/QuizPanel';
import TechniqueSimulator from '../activities/TechniqueSimulator';
import VirtualCookingLab from '../activities/VirtualCookingLab';
import CheckpointOverlay from '../ui/CheckpointOverlay';

interface Props {
  activeModule: number;
  onSelectModule: (id: number) => void;
  progress: StudentProgress;
  onMarkModuleComplete: (id: number) => void;
  onCompleteCheckpoint: (checkpointId: string) => void;
  onUpdateActivityScore: (key: keyof StudentProgress['activityScores'], score: number) => void;
  onCompleteRecipe: (recipeId: RecipeGuide['id'], score: number) => void;
  onSaveFoodpreneur: (plan: FoodpreneurPlan, score: number) => void;
  onCompleteEvaluation: (score: number, answers: Record<string, number>) => void;
  onNavigate: (route: AppRoute) => void;
  onOpen3DModel: (modelId: string) => void;
}

export default function ModulesView({
  activeModule,
  onSelectModule,
  progress,
  onMarkModuleComplete,
  onCompleteCheckpoint,
  onUpdateActivityScore,
  onCompleteRecipe,
  onSaveFoodpreneur,
  onCompleteEvaluation,
  onNavigate,
  onOpen3DModel,
}: Props) {
  const [productFilter, setProductFilter] = useState<'semua' | 'siap_saji' | 'minuman' | 'setengah_jadi'>('semua');
  const [activeSectionIdx, setActiveSectionIdx] = useState<0 | 1>(0);
  const [activeCheckpoint, setActiveCheckpoint] = useState<SubModuleCheckpoint | null>(null);
  const sectionTopRef = useRef<HTMLDivElement | null>(null);

  const currentMeta = MODULE_METADATA.find((m) => m.id === activeModule) || MODULE_METADATA[0];
  const isCompleted = progress.completedModules.includes(currentMeta.id);

  const moduleCheckpoints = SUBMODULE_CHECKPOINTS.filter((cp) => cp.moduleId === currentMeta.id);
  const sectionACheckpoint = moduleCheckpoints[0];
  const sectionBCheckpoint = moduleCheckpoints[1];
  const currentCheckpoint = activeSectionIdx === 0 ? sectionACheckpoint : sectionBCheckpoint;

  useEffect(() => {
    setActiveSectionIdx(0);
    setActiveCheckpoint(null);
  }, [activeModule]);

  const foodItems12 = OBJECTS_3D.filter(
    (o) => o.category === 'serealia' || o.category === 'umbi' || o.category === 'kacang'
  );

  const visibleProducts =
    productFilter === 'semua'
      ? PRODUCT_EXAMPLES
      : PRODUCT_EXAMPLES.filter((p) => p.type === productFilter);

  const openCheckpoint = (cp: SubModuleCheckpoint) => {
    soundFx.playClick();
    setActiveCheckpoint(cp);
  };

  const handleContinueAfterCheckpoint = () => {
    if (!activeCheckpoint) return;
    const cpId = activeCheckpoint.id;
    setActiveCheckpoint(null);

    if (sectionACheckpoint && cpId === sectionACheckpoint.id) {
      setActiveSectionIdx(1);
      sectionTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (sectionBCheckpoint && cpId === sectionBCheckpoint.id) {
      onMarkModuleComplete(currentMeta.id);
      if (currentMeta.id < 6) {
        onSelectModule(currentMeta.id + 1);
      } else {
        onNavigate('results');
      }
    }
  };

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Module Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E4E0D4] bg-white p-3">
        {MODULE_METADATA.map((m) => {
          const active = m.id === currentMeta.id;
          const done = progress.completedModules.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                soundFx.playClick();
                onSelectModule(m.id);
              }}
              className={`flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-emerald-700 text-white'
                  : done
                  ? 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                  : 'bg-[#FAFAF7] text-stone-700 hover:bg-stone-100'
              }`}
            >
              <span>{m.code}</span>
              {done && <CheckCircle2 className={`h-3.5 w-3.5 ${active ? 'text-emerald-100' : 'text-emerald-700'}`} />}
            </button>
          );
        })}
      </div>

      {/* Module Header Banner */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-emerald-700">
            {currentMeta.code} · {currentMeta.jp}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-stone-900 sm:text-3xl">
            {currentMeta.title}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{currentMeta.summary}</p>
          <ul className="mt-3 space-y-1 text-xs text-stone-700">
            {currentMeta.objectives.map((o) => (
              <li key={o}>• {o}</li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => {
            soundFx.playCorrect();
            onMarkModuleComplete(currentMeta.id);
          }}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
            isCompleted
              ? 'border border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'bg-emerald-700 text-white hover:bg-emerald-800'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{isCompleted ? 'Modul Selesai Dipelajari' : 'Tandai Modul Selesai'}</span>
        </button>
      </div>

      {/* Sub-Module Section Switcher */}
      <div ref={sectionTopRef} className="grid gap-3 sm:grid-cols-2">
        {moduleCheckpoints.map((cp, idx) => {
          const isActive = activeSectionIdx === idx;
          const passed = progress.completedCheckpoints.includes(cp.id);
          return (
            <button
              key={cp.id}
              type="button"
              onClick={() => {
                soundFx.playClick();
                setActiveSectionIdx(idx as 0 | 1);
              }}
              className={`flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                isActive
                  ? 'border-emerald-700 bg-white ring-1 ring-emerald-700'
                  : 'border-[#E4E0D4] bg-[#FAFAF7] hover:bg-white'
              }`}
            >
              <div>
                <p className="text-[11px] font-semibold text-emerald-800">{cp.sectionCode}</p>
                <p className="font-display text-sm font-bold text-stone-900">{cp.sectionTitle}</p>
              </div>
              {passed ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Tuntas</span>
                </span>
              ) : (
                <span className="text-xs font-medium text-stone-500 shrink-0">
                  {cp.questions.length} Soal Cek
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* MODULE 1 */}
      {currentMeta.id === 1 && activeSectionIdx === 0 && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            {GROUP_DEFINITIONS.map((grp) => (
              <article key={grp.id} className="rounded-2xl border border-[#E4E0D4] bg-white p-5">
                <p className="text-xs font-medium text-stone-500">{grp.scientificNote}</p>
                <h2 className="mt-1 font-display text-xl font-bold text-stone-900">{grp.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-700">{grp.definition}</p>
                <ul className="mt-3 space-y-1.5 border-t border-[#E4E0D4] pt-3 text-xs leading-relaxed text-stone-600">
                  {grp.keyTraits.map((t) => (
                    <li key={t}>• {t}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      )}

      {currentMeta.id === 1 && activeSectionIdx === 1 && (
        <div className="space-y-6">
          {/* 12 Compulsory Ingredients Catalog with direct 3D Launch */}
          <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E0D4] pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-stone-900">
                  12 Bahan Pangan Wajib: Serealia, Umbi, dan Kacang-Kacangan
                </h2>
                <p className="text-xs text-stone-600">
                  Klik tombol “Lihat 3D” pada bahan mana pun untuk memeriksa struktur tiga dimensinya secara langsung.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('lab3d')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer"
              >
                <Box className="h-3.5 w-3.5 text-emerald-700" />
                <span>Buka Lab 3D Lengkap</span>
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {foodItems12.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-4"
                >
                  <div>
                    <p className="text-[11px] font-medium text-stone-500">{item.categoryLabel}</p>
                    <h3 className="mt-0.5 font-display text-base font-bold text-stone-900">{item.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">{item.shortDesc}</p>
                    <p className="mt-2 text-xs text-stone-800">
                      <strong>Gizi Utama:</strong> {item.nutrients[0]?.label} ({item.nutrients[0]?.amount})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpen3DModel(item.id)}
                    className="mt-3 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 cursor-pointer"
                  >
                    <Box className="h-3.5 w-3.5" />
                    <span>Lihat 3D</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <FoodClassificationGame
            bestScore={progress.activityScores.classification}
            onCompleteScore={(sc) => onUpdateActivityScore('classification', sc)}
          />

          <NutritionDetectiveGame
            bestScore={progress.activityScores.nutrition}
            onCompleteScore={(sc) => onUpdateActivityScore('nutrition', sc)}
          />
        </div>
      )}

      {/* MODULE 2 */}
      {currentMeta.id === 2 && activeSectionIdx === 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5">
            <p className="text-xs font-semibold text-sky-800">Kelompok 1 · Moist Heat</p>
            <h2 className="mt-1 font-display text-lg font-bold text-stone-900">Teknik Panas Basah (5)</h2>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">
              Menggunakan air, kaldu, atau uap air panas sebagai media penghantar panas:
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-stone-800">
              <li>• <strong>Boiling:</strong> merebus dalam air mendidih 100°C.</li>
              <li>• <strong>Steaming:</strong> mengukus dengan uap air panas tertutup.</li>
              <li>• <strong>Au Bain Marie:</strong> mengetim di dua wadah bertingkat.</li>
              <li>• <strong>Stewing:</strong> menyetup perlahan dengan cairan sedikit.</li>
              <li>• <strong>Blanching:</strong> celup air mendidih sebentar lalu air es.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5">
            <p className="text-xs font-semibold text-amber-800">Kelompok 2 · Dry Heat</p>
            <h2 className="mt-1 font-display text-lg font-bold text-stone-900">Teknik Panas Kering (6)</h2>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">
              Menghantarkan panas tanpa air melalui minyak panas, udara oven, atau bara api:
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-stone-800">
              <li>• <strong>Deep Frying:</strong> goreng minyak banyak hingga terendam.</li>
              <li>• <strong>Shallow Frying:</strong> goreng minyak dangkal dibalik.</li>
              <li>• <strong>Sautéing:</strong> menumis cepat dengan sedikit minyak.</li>
              <li>• <strong>Baking:</strong> memanggang adonan dalam oven panas kering.</li>
              <li>• <strong>Grilling:</strong> membakar langsung di atas bara/kisi.</li>
              <li>• <strong>Roasting:</strong> menyangrai/memanggang kering biji utuh.</li>
            </ul>
          </div>
        </div>
      )}

      {currentMeta.id === 2 && activeSectionIdx === 1 && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5">
            <p className="text-xs font-semibold text-emerald-800">Kelompok 3 · Teknik Penunjang</p>
            <h2 className="mt-1 font-display text-lg font-bold text-stone-900">Teknik Pengolahan Tambahan (4)</h2>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">
              Mengubah struktur fisik maupun biokimia bahan pangan untuk daya simpan dan bentuk:
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs text-stone-800">
              <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-3">
                <strong>Fermentasi:</strong> peran mikroba baik seperti <em>Rhizopus oligosporus</em> (tempe, tape).
              </div>
              <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-3">
                <strong>Penepungan:</strong> pengeringan dan penggilingan menjadi tepung awet.
              </div>
              <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-3">
                <strong>Penghalusan:</strong> melumatkan bahan dengan ulekan, alu, atau blender.
              </div>
              <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-3">
                <strong>Pencetakan:</strong> membentuk adonan agar rapi dan seragam.
              </div>
            </div>
          </div>

          <TechniqueSimulator
            bestScore={progress.activityScores.techniqueSim}
            onCompleteScore={(sc) => onUpdateActivityScore('techniqueSim', sc)}
          />
        </div>
      )}

      {/* MODULE 3 */}
      {currentMeta.id === 3 && activeSectionIdx === 0 && (
        <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E0D4] pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-stone-900">
                Klasifikasi Ragam Produk Olahan Pangan
              </h2>
              <p className="text-xs text-stone-600">
                Filter kategori untuk membandingkan makanan siap saji, minuman olahan, dan produk setengah jadi.
              </p>
            </div>
            <div className="flex flex-wrap gap-1 rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-1">
              {(
                [
                  { id: 'semua', label: 'Semua (9)' },
                  { id: 'siap_saji', label: 'Makanan Siap Saji' },
                  { id: 'minuman', label: 'Minuman Olahan' },
                  { id: 'setengah_jadi', label: 'Setengah Jadi' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setProductFilter(tab.id);
                  }}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    productFilter === tab.id ? 'bg-emerald-700 text-white' : 'text-stone-700 hover:bg-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((prod) => (
              <article key={prod.id} className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-4">
                <p className="text-[11px] font-semibold text-emerald-800">{prod.typeLabel}</p>
                <h3 className="mt-1 font-display text-base font-bold text-stone-900">{prod.name}</h3>
                <p className="mt-1.5 text-xs text-stone-700">
                  <strong>Bahan:</strong> {prod.baseIngredient}
                </p>
                <p className="mt-1 text-xs text-stone-700">
                  <strong>Teknik:</strong> {prod.techniqueUsed}
                </p>
                <p className="mt-2 border-t border-[#E4E0D4] pt-2 text-xs leading-relaxed text-stone-600">
                  {prod.shelfLifeAndBenefit}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {currentMeta.id === 3 && activeSectionIdx === 1 && (
        <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-stone-900">
            Mengapa Produk Pangan Setengah Jadi Penting?
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Pengolahan menjadi tepung, gaplek, atau bahan setengah jadi memberi empat keuntungan strategis:
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HALF_FINISHED_BENEFITS.map((b, i) => (
              <div key={b.title} className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-4">
                <p className="font-mono text-xs font-bold text-emerald-800">0{i + 1}</p>
                <h3 className="mt-1 font-display text-sm font-bold text-stone-900">{b.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">{b.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 4 */}
      {currentMeta.id === 4 && activeSectionIdx === 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTION_STAGES.map((st) => (
            <div key={st.id} className="rounded-2xl border border-[#E4E0D4] bg-white p-5">
              <h2 className="font-display text-base font-bold text-stone-900">{st.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">{st.summary}</p>
              <ul className="mt-3 space-y-1.5 border-t border-[#E4E0D4] pt-3 text-xs text-stone-700">
                {st.checklist.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {currentMeta.id === 4 && activeSectionIdx === 1 && (
        <ProductionPuzzleGame
          puzzleBest={progress.activityScores.productionPuzzle}
          hygieneBest={progress.activityScores.hygieneChallenge}
          onCompletePuzzle={(sc) => onUpdateActivityScore('productionPuzzle', sc)}
          onCompleteHygiene={(sc) => onUpdateActivityScore('hygieneChallenge', sc)}
        />
      )}

      {/* MODULE 5 */}
      {currentMeta.id === 5 && activeSectionIdx === 0 && (
        <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold text-stone-900">
            Ringkasan Standar Praktik 3 Produk Unggulan
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Pelajari kombinasi bahan, teknik utama, dan kunci keselamatan kerja sebelum memasuki simulasi memasak virtual pada Bagian 5B.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-4">
              <p className="text-xs font-semibold text-amber-800">1. Serealia · Deep Frying</p>
              <h3 className="mt-1 font-display text-base font-bold text-stone-900">Bakwan Jagung Manis Renyah</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
                250 g jagung manis pipil, 100 g terigu, 2 sdm tepung beras, telur, daun bawang, bumbu halus, 500 ml minyak panas 170–180°C.
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-4">
              <p className="text-xs font-semibold text-purple-800">2. Umbi · Steaming & Pencetakan</p>
              <h3 className="mt-1 font-display text-base font-bold text-stone-900">Getuk Lindri Pelangi</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
                500 g singkong kupas dikukus 25–30 menit, dihaluskan selagi hangat bersama gula, margarin, vanili, pewarna food-grade, dan kelapa kukus.
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-4">
              <p className="text-xs font-semibold text-emerald-800">3. Kacang · Boiling & Penyaringan</p>
              <h3 className="mt-1 font-display text-base font-bold text-stone-900">Sari Kacang Hijau Jahe</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
                200 g kacang hijau rendam 2 jam, rebus dalam 1.500 ml air bersama jahe & pandan, blender, saring halus, lalu rebus bersama gula merah.
              </p>
            </div>
          </div>
        </div>
      )}

      {currentMeta.id === 5 && activeSectionIdx === 1 && (
        <VirtualCookingLab
          scores={{
            bakwan: progress.activityScores.cookingBakwan,
            getuk: progress.activityScores.cookingGetuk,
            sari: progress.activityScores.cookingSari,
          }}
          onCompleteRecipe={onCompleteRecipe}
        />
      )}

      {/* MODULE 6 */}
      {currentMeta.id === 6 && activeSectionIdx === 0 && (
        <QuizPanel
          title="Evaluasi Akhir: Serealia, Umbi dan Kacang untuk Kita"
          subtitle="5 Soal Evaluasi Inti + 5 Soal Pengayaan Terapan"
          questions={EVALUATION_QUESTIONS}
          savedScore={progress.evaluationScore}
          savedDone={progress.evaluationDone}
          onFinish={onCompleteEvaluation}
        />
      )}

      {currentMeta.id === 6 && activeSectionIdx === 1 && (
        <FoodpreneurChallenge
          initialPlan={progress.foodpreneurPlan}
          bestScore={progress.activityScores.foodpreneur}
          onSavePlan={onSaveFoodpreneur}
        />
      )}

      {/* Knowledge Checkpoint Call-to-Action Card after completing sub-module section */}
      {currentCheckpoint && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div>
            <p className="text-xs font-semibold text-emerald-800">
              Penguatan Pemahaman · {currentCheckpoint.sectionCode}
            </p>
            <h3 className="mt-0.5 font-display text-base font-bold text-emerald-950">
              Selesai mempelajari {currentCheckpoint.sectionTitle}?
            </h3>
            <p className="mt-0.5 text-xs text-emerald-800">
              Jawab {currentCheckpoint.questions.length} pertanyaan singkat di Knowledge Checkpoint sebelum lanjut ke bagian berikutnya.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openCheckpoint(currentCheckpoint)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>
              {progress.completedCheckpoints.includes(currentCheckpoint.id)
                ? 'Ulangi Knowledge Checkpoint'
                : 'Mulai Knowledge Checkpoint'}
            </span>
          </button>
        </div>
      )}

      {/* Bottom Module Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E0D4] bg-white px-5 py-4">
        <button
          type="button"
          disabled={currentMeta.id === 1}
          onClick={() => {
            soundFx.playClick();
            onSelectModule(currentMeta.id - 1);
          }}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Modul Sebelumnya</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
        >
          Kembali ke Menu Utama
        </button>

        {currentMeta.id < 6 ? (
          <button
            type="button"
            onClick={() => {
              if (
                sectionBCheckpoint &&
                !progress.completedCheckpoints.includes(sectionBCheckpoint.id)
              ) {
                openCheckpoint(sectionBCheckpoint);
              } else {
                soundFx.playClick();
                onMarkModuleComplete(currentMeta.id);
                onSelectModule(currentMeta.id + 1);
              }
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            <span>Selesaikan & Lanjut Modul {currentMeta.id + 1}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('results')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            <span>Lihat Hasil Belajar & Lencana</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Knowledge Checkpoint Overlay Modal */}
      {activeCheckpoint && (
        <CheckpointOverlay
          title={activeCheckpoint.sectionTitle}
          subtitle={`Knowledge Checkpoint · ${activeCheckpoint.sectionCode}`}
          content={activeCheckpoint.questions}
          alreadyCompleted={progress.completedCheckpoints.includes(activeCheckpoint.id)}
          continueLabel={activeCheckpoint.nextSectionLabel}
          onComplete={() => onCompleteCheckpoint(activeCheckpoint.id)}
          onContinue={handleContinueAfterCheckpoint}
          onClose={() => setActiveCheckpoint(null)}
        />
      )}
    </section>
  );
}

export { DIAGNOSTIC_QUESTIONS };
