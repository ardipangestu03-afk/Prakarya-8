import { useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { HYGIENE_RULES, PRODUCTION_STAGES } from '../../data/curriculumData';
import { soundFx } from '../../utils/soundFx';

interface Props {
  puzzleBest: number;
  hygieneBest: number;
  onCompletePuzzle: (score: number) => void;
  onCompleteHygiene: (score: number) => void;
}

const INITIAL_SHUFFLED = [
  PRODUCTION_STAGES[2],
  PRODUCTION_STAGES[0],
  PRODUCTION_STAGES[3],
  PRODUCTION_STAGES[1],
];

export default function ProductionPuzzleGame({
  puzzleBest,
  hygieneBest,
  onCompletePuzzle,
  onCompleteHygiene,
}: Props) {
  // Puzzle State
  const [orderedStages, setOrderedStages] = useState(INITIAL_SHUFFLED);
  const [puzzleChecked, setPuzzleChecked] = useState(false);
  const [puzzleCorrect, setPuzzleCorrect] = useState(false);

  // Hygiene State
  const [hygieneIndex, setHygieneIndex] = useState(0);
  const [hygieneChoice, setHygieneChoice] = useState<boolean | null>(null);
  const [hygieneFirstTry, setHygieneFirstTry] = useState(0);
  const [hygieneWrongCurrent, setHygieneWrongCurrent] = useState(false);
  const [hygieneDone, setHygieneDone] = useState(false);

  const moveStage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= orderedStages.length) return;
    soundFx.playClick();
    const copy = [...orderedStages];
    const temp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = temp;
    setOrderedStages(copy);
    setPuzzleChecked(false);
  };

  const checkPuzzle = () => {
    setPuzzleChecked(true);
    const allCorrect = orderedStages.every((st, idx) => st.order === idx + 1);
    setPuzzleCorrect(allCorrect);
    if (allCorrect) {
      soundFx.playCorrect();
      onCompletePuzzle(100);
    } else {
      soundFx.playWrong();
    }
  };

  const resetPuzzle = () => {
    soundFx.playClick();
    setOrderedStages(INITIAL_SHUFFLED);
    setPuzzleChecked(false);
    setPuzzleCorrect(false);
  };

  // Hygiene Handlers
  const currentRule = HYGIENE_RULES[hygieneIndex];
  const isHygieneRight = hygieneChoice === currentRule.isSafeAction;

  const chooseHygiene = (choice: boolean) => {
    if (hygieneChoice !== null && isHygieneRight) return;
    setHygieneChoice(choice);
    if (choice === currentRule.isSafeAction) {
      soundFx.playCorrect();
      if (!hygieneWrongCurrent) setHygieneFirstTry((c) => c + 1);
    } else {
      soundFx.playWrong();
      setHygieneWrongCurrent(true);
    }
  };

  const nextHygiene = () => {
    soundFx.playClick();
    if (hygieneIndex + 1 < HYGIENE_RULES.length) {
      setHygieneIndex((i) => i + 1);
      setHygieneChoice(null);
      setHygieneWrongCurrent(false);
    } else {
      const score = Math.max(60, Math.round((hygieneFirstTry / HYGIENE_RULES.length) * 100));
      setHygieneDone(true);
      onCompleteHygiene(score);
    }
  };

  const resetHygiene = () => {
    soundFx.playClick();
    setHygieneIndex(0);
    setHygieneChoice(null);
    setHygieneFirstTry(0);
    setHygieneWrongCurrent(false);
    setHygieneDone(false);
  };

  return (
    <div className="space-y-6">
      {/* 1. Food Production Puzzle */}
      <section className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E0D4] pb-4">
          <div>
            <p className="text-xs font-medium text-emerald-700">Aktivitas 06 · Food Production Puzzle</p>
            <h3 className="mt-1 font-display text-xl font-bold text-stone-900">
              Susun Urutan Tahapan Pengolahan Pangan
            </h3>
            <p className="mt-1 text-sm text-stone-600">
              Gunakan tombol naik/turun untuk menyusun keempat tahap pengolahan dari awal hingga akhir secara sistematis.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-stone-600">
              Skor Terbaik: <strong className="font-mono tabular-nums text-emerald-700">{puzzleBest}</strong>
            </span>
            <button
              type="button"
              onClick={resetPuzzle}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E4E0D4] bg-[#FAFAF7] px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Acak Ulang</span>
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {orderedStages.map((stage, idx) => {
            const isSlotRight = puzzleChecked && stage.order === idx + 1;
            const isSlotWrong = puzzleChecked && stage.order !== idx + 1;
            return (
              <div
                key={stage.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                  isSlotRight
                    ? 'border-emerald-300 bg-emerald-50/70'
                    : isSlotWrong
                    ? 'border-amber-300 bg-amber-50/70'
                    : 'border-[#E4E0D4] bg-[#FAFAF7]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E4E0D4] font-mono text-xs font-bold tabular-nums text-stone-700">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold text-stone-900">
                      {stage.title.replace(/^\d+\.\s*/, '')}
                    </p>
                    <p className="text-xs text-stone-600">{stage.summary}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveStage(idx, -1)}
                    aria-label={`Naikkan ${stage.title}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E0D4] bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === orderedStages.length - 1}
                    onClick={() => moveStage(idx, 1)}
                    aria-label={`Turunkan ${stage.title}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E0D4] bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={checkPuzzle}
            className="min-h-[44px] rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            Periksa Urutan Tahapan
          </button>
          {puzzleChecked && (
            <p
              className={`text-sm font-medium ${
                puzzleCorrect ? 'text-emerald-800' : 'text-amber-800'
              }`}
            >
              {puzzleCorrect
                ? 'Sempurna! Urutan kerja Prakarya selalu: Perencanaan → Pelaksanaan → Penyajian & Pengemasan → Evaluasi (Skor 100).'
                : 'Masih ada urutan yang tertukar. Ingat: kita harus merencanakan dulu sebelum membuat, dan mengevaluasi paling akhir.'}
            </p>
          )}
        </div>
      </section>

      {/* 2. Hygiene and Safety Challenge */}
      <section className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E0D4] pb-4">
          <div>
            <p className="text-xs font-medium text-emerald-700">Aktivitas 07 · Hygiene and Safety Challenge</p>
            <h3 className="mt-1 font-display text-xl font-bold text-stone-900">
              Identifikasi Tindakan Higiene & Keselamatan Kerja (K3)
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-stone-600">
              Skor Terbaik: <strong className="font-mono tabular-nums text-emerald-700">{hygieneBest}</strong>
            </span>
            <button
              type="button"
              onClick={resetHygiene}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E4E0D4] bg-[#FAFAF7] px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ulangi</span>
            </button>
          </div>
        </div>

        {hygieneDone ? (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <p className="font-display text-lg font-bold text-emerald-950">
              Tantangan Higiene & K3 Selesai!
            </p>
            <p className="mt-1 text-sm text-emerald-800">
              Ketepatan awal:{' '}
              <span className="font-mono font-bold tabular-nums">{hygieneFirstTry}/{HYGIENE_RULES.length}</span> · Skor:{' '}
              <span className="font-mono font-bold tabular-nums">
                {Math.max(60, Math.round((hygieneFirstTry / HYGIENE_RULES.length) * 100))}/100
              </span>
            </p>
          </div>
        ) : (
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs text-stone-500">
              <span className="font-semibold text-stone-700">{currentRule.categoryLabel}</span>
              <span className="font-mono tabular-nums">Situasi {hygieneIndex + 1}/{HYGIENE_RULES.length}</span>
            </div>

            <div className="mt-3 rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-4 text-base leading-relaxed text-stone-900">
              “{currentRule.scenario}”
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => chooseHygiene(true)}
                className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                  hygieneChoice === true && isHygieneRight
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                    : hygieneChoice === true && !isHygieneRight
                    ? 'border-red-300 bg-red-50 text-red-900'
                    : 'border-[#E4E0D4] bg-white text-stone-800 hover:border-emerald-600'
                }`}
              >
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                <span>Tindakan Benar & Aman (Higienis / K3)</span>
              </button>

              <button
                type="button"
                onClick={() => chooseHygiene(false)}
                className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                  hygieneChoice === false && isHygieneRight
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                    : hygieneChoice === false && !isHygieneRight
                    ? 'border-red-300 bg-red-50 text-red-900'
                    : 'border-[#E4E0D4] bg-white text-stone-800 hover:border-red-400'
                }`}
              >
                <ShieldAlert className="h-4 w-4 text-red-600" />
                <span>Tindakan Salah / Berbahaya</span>
              </button>
            </div>

            {hygieneChoice !== null && (
              <div
                className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
                  isHygieneRight
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                <p className="max-w-2xl">
                  {isHygieneRight
                    ? currentRule.explanation
                    : 'Coba evaluasi kembali risikonya! Apakah tindakan ini menjaga kebersihan makanan dan keselamatan tubuh?'}
                </p>
                {isHygieneRight && (
                  <button
                    type="button"
                    onClick={nextHygiene}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{hygieneIndex + 1 < HYGIENE_RULES.length ? 'Situasi Berikutnya' : 'Selesai'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
