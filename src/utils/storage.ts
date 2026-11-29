import type { StudentProgress } from '../types/learning';

const STORAGE_KEY = 'mpi_serealia_umbi_kacang_v1';

export const DEFAULT_PROGRESS: StudentProgress = {
  studentName: '',
  studentClass: 'VIII',
  diagnosticDone: false,
  diagnosticScore: 0,
  completedModules: [],
  completedCheckpoints: [],
  explored3DIds: [],
  activityScores: {
    classification: 0,
    nutrition: 0,
    techniqueSim: 0,
    cookingBakwan: 0,
    cookingGetuk: 0,
    cookingSari: 0,
    productionPuzzle: 0,
    hygieneChallenge: 0,
    foodpreneur: 0,
  },
  evaluationDone: false,
  evaluationScore: 0,
  evaluationAnswers: {},
  unlockedBadges: [],
  reflectionNote: '',
  foodpreneurPlan: {
    productName: 'Keripik Talas Renyah Nusantara',
    baseCategory: 'umbi',
    mainIngredient: 'Talas',
    techniqueId: 'deep_frying',
    packagingType: 'Standing pouch food-grade berlabel gizi & tanggal kedaluwarsa',
    targetConsumer: 'Pelajar SMP/SMA dan keluarga pecinta camilan lokal',
    portionCount: 20,
    ingredientCost: 45000,
    packagingCost: 20000,
    operationalCost: 15000,
    marginPercent: 40,
    marketingChannels: ['Kantin Sekolah', 'Media Sosial & WhatsApp'],
    tagline: 'Renyah Alami dari Umbi Lokal Bergizi',
  },
  lastUpdated: new Date().toISOString(),
};

export function loadProgress(): StudentProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudentProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      activityScores: {
        ...DEFAULT_PROGRESS.activityScores,
        ...(parsed.activityScores ?? {}),
      },
      foodpreneurPlan: {
        ...DEFAULT_PROGRESS.foodpreneurPlan,
        ...(parsed.foodpreneurPlan ?? {}),
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: StudentProgress): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...progress,
        lastUpdated: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetAllProgress(): StudentProgress {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return { ...DEFAULT_PROGRESS, lastUpdated: new Date().toISOString() };
}

export function computeUnlockedBadges(p: StudentProgress): string[] {
  const badges = new Set<string>(p.unlockedBadges);
  if (p.explored3DIds.length >= 6) badges.add('penjelajah_3d');
  if (p.activityScores.classification >= 80 && p.activityScores.nutrition >= 80) {
    badges.add('detektif_gizi');
  }
  if (p.activityScores.techniqueSim >= 80) badges.add('ahli_teknik');
  if (
    p.activityScores.cookingBakwan >= 80 &&
    p.activityScores.cookingGetuk >= 80 &&
    p.activityScores.cookingSari >= 80
  ) {
    badges.add('koki_prakarya');
  }
  if (p.activityScores.productionPuzzle >= 80 && p.activityScores.hygieneChallenge >= 80) {
    badges.add('duta_k3');
  }
  if (p.activityScores.foodpreneur >= 80) badges.add('wirausaha_muda');
  if (p.evaluationDone && p.evaluationScore >= 80) badges.add('master_pangan');
  return Array.from(badges);
}
