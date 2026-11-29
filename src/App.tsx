import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Award } from 'lucide-react';
import Navbar from './components/Navbar';
import FoodpreneurChallenge from './components/activities/FoodpreneurChallenge';
import QuizPanel from './components/activities/QuizPanel';
import TechniqueSimulator from './components/activities/TechniqueSimulator';
import VirtualCookingLab from './components/activities/VirtualCookingLab';
import DashboardView from './components/views/DashboardView';
import IntroGuideView from './components/views/IntroGuideView';
import Lab3DView from './components/views/Lab3DView';
import ModulesView from './components/views/ModulesView';
import ResultsView from './components/views/ResultsView';
import WelcomeView from './components/views/WelcomeView';
import {
  BADGES,
  DIAGNOSTIC_QUESTIONS,
  EVALUATION_QUESTIONS,
} from './data/curriculumData';
import type { AppRoute, FoodpreneurPlan, RecipeGuide, StudentProgress } from './types/learning';
import { soundFx } from './utils/soundFx';
import {
  computeUnlockedBadges,
  loadProgress,
  resetAllProgress,
  saveProgress,
} from './utils/storage';

export default function App() {
  const [progress, setProgress] = useState<StudentProgress>(() => loadProgress());
  const [route, setRoute] = useState<AppRoute>('welcome');
  const [activeModule, setActiveModule] = useState<number>(1);
  const [selected3DModel, setSelected3DModel] = useState<string>('jagung');
  const [muted, setMuted] = useState<boolean>(false);
  const [newBadgeBanner, setNewBadgeBanner] = useState<string | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const updateProgress = useCallback((updater: (prev: StudentProgress) => StudentProgress) => {
    setProgress((prev) => {
      const nextRaw = updater(prev);
      const nextBadges = computeUnlockedBadges(nextRaw);
      if (nextBadges.length > prev.unlockedBadges.length) {
        const added = nextBadges.find((b) => !prev.unlockedBadges.includes(b));
        const badgeMeta = BADGES.find((b) => b.id === added);
        if (badgeMeta) {
          soundFx.playBadge();
          setNewBadgeBanner(badgeMeta.title);
        }
      }
      return { ...nextRaw, unlockedBadges: nextBadges };
    });
  }, []);

  useEffect(() => {
    if (!newBadgeBanner) return;
    const t = window.setTimeout(() => setNewBadgeBanner(null), 5000);
    return () => clearTimeout(t);
  }, [newBadgeBanner]);

  const navigate = useCallback((nextRoute: AppRoute) => {
    soundFx.playClick();
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const overallPercent = useMemo(() => {
    const modulePoints = (progress.completedModules.length / 6) * 40;
    const labPoints = Math.min(progress.explored3DIds.length / 10, 1) * 15;
    const activityValues = Object.values(progress.activityScores);
    const doneActivities = activityValues.filter((v) => v > 0).length;
    const activityPoints = (doneActivities / activityValues.length) * 25;
    const evalPoints = progress.evaluationDone ? 20 : 0;
    return Math.min(100, Math.round(modulePoints + labPoints + activityPoints + evalPoints));
  }, [progress]);

  const toggleMute = () => {
    const next = !muted;
    soundFx.muted = next;
    setMuted(next);
  };

  const handleOpen3DModel = (modelId: string) => {
    setSelected3DModel(modelId);
    updateProgress((p) => ({
      ...p,
      explored3DIds: p.explored3DIds.includes(modelId)
        ? p.explored3DIds
        : [...p.explored3DIds, modelId],
    }));
    navigate('lab3d');
  };

  const handleExploreModel = useCallback(
    (id: string) => {
      updateProgress((p) => ({
        ...p,
        explored3DIds: p.explored3DIds.includes(id)
          ? p.explored3DIds
          : [...p.explored3DIds, id],
      }));
    },
    [updateProgress]
  );

  const handleMarkModuleComplete = (id: number) => {
    updateProgress((p) => ({
      ...p,
      completedModules: p.completedModules.includes(id)
        ? p.completedModules
        : [...p.completedModules, id],
    }));
  };

  const handleCompleteCheckpoint = (checkpointId: string) => {
    updateProgress((p) => ({
      ...p,
      completedCheckpoints: p.completedCheckpoints.includes(checkpointId)
        ? p.completedCheckpoints
        : [...p.completedCheckpoints, checkpointId],
    }));
  };

  const handleUpdateActivityScore = (
    key: keyof StudentProgress['activityScores'],
    score: number
  ) => {
    updateProgress((p) => ({
      ...p,
      activityScores: {
        ...p.activityScores,
        [key]: Math.max(p.activityScores[key], score),
      },
    }));
  };

  const handleCompleteRecipe = (recipeId: RecipeGuide['id'], score: number) => {
    const map: Record<RecipeGuide['id'], keyof StudentProgress['activityScores']> = {
      bakwan_jagung: 'cookingBakwan',
      getuk_lindri: 'cookingGetuk',
      sari_kacang_hijau: 'cookingSari',
    };
    handleUpdateActivityScore(map[recipeId], score);
  };

  const handleSaveFoodpreneur = (plan: FoodpreneurPlan, score: number) => {
    updateProgress((p) => ({
      ...p,
      foodpreneurPlan: plan,
      activityScores: {
        ...p.activityScores,
        foodpreneur: Math.max(p.activityScores.foodpreneur, score),
      },
    }));
  };

  const handleCompleteEvaluation = (score: number, answers: Record<string, number>) => {
    updateProgress((p) => ({
      ...p,
      evaluationDone: true,
      evaluationScore: Math.max(p.evaluationScore, score),
      evaluationAnswers: answers,
      completedModules: p.completedModules.includes(6)
        ? p.completedModules
        : [...p.completedModules, 6],
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#1C1917]">
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        muted={muted}
        onToggleMute={toggleMute}
        overallPercent={overallPercent}
      />

      {newBadgeBanner && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-xl border border-emerald-300 bg-white px-4 py-3 shadow-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
            <Award className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold text-emerald-700">Lencana Baru Terbuka</p>
            <p className="font-display text-sm font-bold text-stone-900">{newBadgeBanner}</p>
          </div>
        </div>
      )}

      <main className="flex-1">
        {route === 'welcome' && (
          <WelcomeView
            studentName={progress.studentName}
            onChangeName={(name) => setProgress((p) => ({ ...p, studentName: name }))}
            onNavigate={navigate}
            onQuickInspect3D={handleOpen3DModel}
          />
        )}

        {route === 'intro' && <IntroGuideView onNavigate={navigate} />}

        {route === 'dashboard' && (
          <DashboardView
            progress={progress}
            overallPercent={overallPercent}
            onNavigate={navigate}
            onOpenModule={(modId) => {
              setActiveModule(modId);
              navigate('modules');
            }}
          />
        )}

        {route === 'diagnostic' && (
          <section className="mx-auto max-w-4xl space-y-4 px-4 py-8 sm:px-6">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Menu Utama</span>
            </button>
            <QuizPanel
              title="Asesmen Diagnostik Awal"
              subtitle="Tahap 05 · Pemetaan Pengetahuan Awal Serealia, Umbi & Kacang"
              questions={DIAGNOSTIC_QUESTIONS}
              savedScore={progress.diagnosticScore}
              savedDone={progress.diagnosticDone}
              onFinish={(score) => {
                updateProgress((p) => ({
                  ...p,
                  diagnosticDone: true,
                  diagnosticScore: score,
                }));
              }}
            />
          </section>
        )}

        {route === 'modules' && (
          <ModulesView
            activeModule={activeModule}
            onSelectModule={setActiveModule}
            progress={progress}
            onMarkModuleComplete={handleMarkModuleComplete}
            onCompleteCheckpoint={handleCompleteCheckpoint}
            onUpdateActivityScore={handleUpdateActivityScore}
            onCompleteRecipe={handleCompleteRecipe}
            onSaveFoodpreneur={handleSaveFoodpreneur}
            onCompleteEvaluation={handleCompleteEvaluation}
            onNavigate={navigate}
            onOpen3DModel={handleOpen3DModel}
          />
        )}

        {route === 'lab3d' && (
          <Lab3DView
            initialModelId={selected3DModel}
            exploredIds={progress.explored3DIds}
            onExploreModel={handleExploreModel}
          />
        )}

        {route === 'simulator' && (
          <section className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Menu Utama</span>
            </button>
            <TechniqueSimulator
              bestScore={progress.activityScores.techniqueSim}
              onCompleteScore={(sc) => handleUpdateActivityScore('techniqueSim', sc)}
            />
          </section>
        )}

        {route === 'cooking_lab' && (
          <section className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Menu Utama</span>
            </button>
            <div>
              <p className="text-xs font-medium text-emerald-700">
                Aktivitas 05 · Praktik Virtual Pengolahan Pangan
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-stone-900 sm:text-3xl">
                Virtual Cooking Lab: 3 Produk Unggulan
              </h1>
            </div>
            <VirtualCookingLab
              scores={{
                bakwan: progress.activityScores.cookingBakwan,
                getuk: progress.activityScores.cookingGetuk,
                sari: progress.activityScores.cookingSari,
              }}
              onCompleteRecipe={handleCompleteRecipe}
            />
          </section>
        )}

        {route === 'foodpreneur' && (
          <section className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Menu Utama</span>
            </button>
            <FoodpreneurChallenge
              initialPlan={progress.foodpreneurPlan}
              bestScore={progress.activityScores.foodpreneur}
              onSavePlan={handleSaveFoodpreneur}
            />
          </section>
        )}

        {route === 'evaluation' && (
          <section className="mx-auto max-w-4xl space-y-4 px-4 py-8 sm:px-6">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Menu Utama</span>
            </button>
            <QuizPanel
              title="Evaluasi Akhir: Serealia, Umbi dan Kacang untuk Kita"
              subtitle="Tahap 11 · 5 Soal Evaluasi Inti + 5 Soal Pengayaan Terapan"
              questions={EVALUATION_QUESTIONS}
              savedScore={progress.evaluationScore}
              savedDone={progress.evaluationDone}
              onFinish={handleCompleteEvaluation}
            />
          </section>
        )}

        {route === 'results' && (
          <ResultsView
            progress={progress}
            overallPercent={overallPercent}
            onUpdateReflection={(note) => setProgress((p) => ({ ...p, reflectionNote: note }))}
            onResetProgress={() => setProgress(resetAllProgress())}
            onNavigate={navigate}
          />
        )}
      </main>

      <footer className="border-t border-[#E4E0D4] bg-white px-4 py-4 text-center text-xs text-stone-500 sm:px-6">
        Serealia, Umbi dan Kacang untuk Kita · Prakarya Pengolahan SMP/MTs Kelas VIII · Kurikulum Merdeka
      </footer>
    </div>
  );
}
