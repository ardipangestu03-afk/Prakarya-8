export type AppRoute =
  | 'welcome'
  | 'intro'
  | 'dashboard'
  | 'diagnostic'
  | 'modules'
  | 'lab3d'
  | 'simulator'
  | 'cooking_lab'
  | 'foodpreneur'
  | 'evaluation'
  | 'results';

export type FoodCategory = 'serealia' | 'umbi' | 'kacang';
export type Object3DCategory = FoodCategory | 'peralatan' | 'produk';

export interface NutrientHighlight {
  label: string;
  amount: string;
  role: string;
}

export interface Object3DItem {
  id: string;
  name: string;
  latinOrSub: string;
  category: Object3DCategory;
  categoryLabel: string;
  shortDesc: string;
  physicalCharacteristics: string[];
  nutrients: NutrientHighlight[];
  uses: string[];
  supportsDissection: boolean;
  dissectionHint?: string;
  animatedHint?: string;
  accentHex: string;
  isEnrichment?: boolean;
}

export type TechniqueGroup = 'panas_basah' | 'panas_kering' | 'tambahan';

export interface CookingTechnique {
  id: string;
  name: string;
  indonesianTerm: string;
  group: TechniqueGroup;
  groupLabel: string;
  temperatureRange: string;
  heatMedium: string;
  description: string;
  suitableIngredients: string[];
  exampleProducts: string[];
  keyTip: string;
}

export interface ProductExample {
  id: string;
  name: string;
  type: 'siap_saji' | 'minuman' | 'setengah_jadi';
  typeLabel: string;
  sourceGroup: FoodCategory;
  baseIngredient: string;
  techniqueUsed: string;
  shelfLifeAndBenefit: string;
}

export interface ProductionStage {
  id: string;
  order: number;
  title: string;
  summary: string;
  checklist: string[];
}

export interface HygieneRule {
  id: string;
  category: 'kebersihan_diri' | 'kebersihan_alat_bahan' | 'kontaminasi_silang' | 'k3_memasak';
  categoryLabel: string;
  scenario: string;
  isSafeAction: boolean;
  explanation: string;
}

export interface RecipeStepInteractive {
  stepNumber: number;
  title: string;
  instruction: string;
  techniqueBadge: string;
  hseReminder: string;
  questionPrompt: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  visualState: 'prep' | 'mix' | 'heat' | 'cook' | 'filter' | 'shape' | 'plate';
}

export interface RecipeGuide {
  id: 'bakwan_jagung' | 'getuk_lindri' | 'sari_kacang_hijau';
  title: string;
  subtitle: string;
  model3dId: string;
  mainTechnique: string;
  duration: string;
  yieldPortion: string;
  ingredients: { name: string; amount: string }[];
  tools: string[];
  preparation: string[];
  steps: RecipeStepInteractive[];
  expectedResult: string;
  safetyAndHygiene: string[];
}

export interface QuizQuestion {
  id: string;
  sourceType: 'inti' | 'pengayaan';
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  criteriaText: string;
  color: string;
}

export interface FoodpreneurPlan {
  productName: string;
  baseCategory: FoodCategory;
  mainIngredient: string;
  techniqueId: string;
  packagingType: string;
  targetConsumer: string;
  portionCount: number;
  ingredientCost: number;
  packagingCost: number;
  operationalCost: number;
  marginPercent: number;
  marketingChannels: string[];
  tagline: string;
}

export interface SubModuleCheckpoint {
  id: string;
  moduleId: number;
  sectionCode: string;
  sectionTitle: string;
  nextSectionLabel: string;
  questions: QuizQuestion[];
}

export interface StudentProgress {
  studentName: string;
  studentClass: string;
  diagnosticDone: boolean;
  diagnosticScore: number;
  completedModules: number[];
  completedCheckpoints: string[];
  explored3DIds: string[];
  activityScores: {
    classification: number;
    nutrition: number;
    techniqueSim: number;
    cookingBakwan: number;
    cookingGetuk: number;
    cookingSari: number;
    productionPuzzle: number;
    hygieneChallenge: number;
    foodpreneur: number;
  };
  evaluationDone: boolean;
  evaluationScore: number;
  evaluationAnswers: Record<string, number>;
  unlockedBadges: string[];
  reflectionNote: string;
  foodpreneurPlan: FoodpreneurPlan;
  lastUpdated: string;
}
