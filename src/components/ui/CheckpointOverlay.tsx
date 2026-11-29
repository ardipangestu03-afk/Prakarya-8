import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, RotateCcw, X, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../../types/learning';
import { soundFx } from '../../utils/soundFx';

export type CheckpointQuestion = Pick<
  QuizQuestion,
  'id' | 'question' | 'options' | 'correctIndex' | 'hint' | 'explanation'
> & {
  topic?: string;
  sourceType?: 'inti' | 'pengayaan';
};

export interface CheckpointCompletionResult {
  score: number;
  firstTryHits: number;
  total: number;
}

export interface CheckpointOverlayProps {
  title: string;
  subtitle?: string;
  content: CheckpointQuestion[];
  isOpen?: boolean;
  alreadyCompleted?: boolean;
  continueLabel?: string;
  onComplete: (result: CheckpointCompletionResult) => void;
  onContinue?: () => void;
  onClose?: () => void;
}

export default function CheckpointOverlay({
  title,
  subtitle = 'Knowledge Checkpoint',
  content,
  isOpen = true,
  alreadyCompleted = false,
  continueLabel = 'Lanjut ke Bagian Berikutnya',
  onComplete,
  onContinue,
  onClose,
}: CheckpointOverlayProps) {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [firstTryHits, setFirstTryHits] = useState(0);
  const [hadWrongOnCurrent, setHadWrongOnCurrent] = useState(false);
  const [finished, setFinished] = useState(false);

  const questions = content;
  const total = questions.length;
  const current = questions[questionIdx];
  const isRight = current ? selectedIdx === current.correctIndex : false;

  // Reset state whenever modal opens with new title or question content
  useEffect(() => {
    setQuestionIdx(0);
    setSelectedIdx(null);
    setFirstTryHits(0);
    setHadWrongOnCurrent(false);
    setFinished(false);
  }, [title, content, isOpen]);

  // Escape key support to dismiss modal
  useEffect(() => {
    if (!isOpen || !onClose) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || total === 0 || !current) return null;

  const handleSelectOption = (idx: number) => {
    if (selectedIdx !== null && isRight) return;
    setSelectedIdx(idx);
    if (idx === current.correctIndex) {
      soundFx.playCorrect();
      if (!hadWrongOnCurrent) {
        setFirstTryHits((c) => c + 1);
      }
    } else {
      soundFx.playWrong();
      setHadWrongOnCurrent(true);
    }
  };

  const handleNextQuestion = () => {
    soundFx.playClick();
    if (questionIdx + 1 < total) {
      setQuestionIdx((i) => i + 1);
      setSelectedIdx(null);
      setHadWrongOnCurrent(false);
    } else {
      const score = Math.round((firstTryHits / total) * 100);
      setFinished(true);
      onComplete({ score, firstTryHits, total });
    }
  };

  const handleRetry = () => {
    soundFx.playClick();
    setQuestionIdx(0);
    setSelectedIdx(null);
    setFirstTryHits(0);
    setHadWrongOnCurrent(false);
    setFinished(false);
  };

  const scorePercent = Math.round((firstTryHits / total) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkpoint-overlay-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/65 p-4"
    >
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E4E0D4] bg-white p-5 shadow-xl sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E0D4] pb-4">
          <div>
            <p className="text-xs font-semibold text-emerald-700">
              {subtitle}
              {alreadyCompleted ? ' · Sudah Dikuasai' : ''}
            </p>
            <h2
              id="checkpoint-overlay-title"
              className="mt-1 font-display text-lg font-bold text-stone-900 sm:text-xl"
            >
              {title}
            </h2>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                onClose();
              }}
              aria-label="Tutup popup checkpoint"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E4E0D4] bg-[#FAFAF7] text-stone-600 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {finished ? (
          <div className="mt-5 space-y-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
              <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-700" />
              <p className="mt-2 font-display text-xl font-bold text-emerald-950">
                Checkpoint Selesai!
              </p>
              <p className="mt-1 text-sm text-emerald-800">
                Ketepatan percobaan pertama:{' '}
                <strong className="font-mono tabular-nums">
                  {firstTryHits}/{total} ({scorePercent}%)
                </strong>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-emerald-900">
                Pemahaman pada bagian ini telah diperkuat. Kamu siap melanjutkan ke materi berikutnya.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Ulangi Pertanyaan</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  if (onContinue) onContinue();
                  else onClose?.();
                }}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                <span>{continueLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between text-xs text-stone-500">
              <span>
                {current.topic ? `${current.topic} · ` : ''}
                <strong
                  className={
                    current.sourceType === 'pengayaan' ? 'text-amber-800' : 'text-emerald-800'
                  }
                >
                  {current.sourceType === 'pengayaan' ? 'Pengayaan' : 'Materi Inti'}
                </strong>
              </span>
              <span className="font-mono font-semibold tabular-nums">
                Pertanyaan {questionIdx + 1} / {total}
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E0D4]">
              <div
                className="h-full bg-emerald-700 transition-transform"
                style={{ width: `${((questionIdx + 1) / total) * 100}%` }}
              />
            </div>

            <p className="text-base font-semibold leading-relaxed text-stone-900">
              {current.question}
            </p>

            <div className="space-y-2.5">
              {current.options.map((opt, idx) => {
                const isPicked = selectedIdx === idx;
                const isCorrectOpt = idx === current.correctIndex;
                let style =
                  'border-[#E4E0D4] bg-[#FAFAF7] text-stone-800 hover:border-emerald-600 hover:bg-white';
                if (isPicked && isCorrectOpt) {
                  style = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
                } else if (isPicked && !isCorrectOpt) {
                  style = 'border-red-300 bg-red-50 text-red-900';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${style}`}
                  >
                    <span>
                      <strong className="mr-2 font-mono text-xs">
                        {String.fromCharCode(65 + idx)}.
                      </strong>
                      {opt}
                    </span>
                    {isPicked && isCorrectOpt && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                    )}
                    {isPicked && !isCorrectOpt && (
                      <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedIdx !== null && !isRight && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900"
              >
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-semibold">Belum tepat — coba periksa petunjuk ini:</p>
                  <p className="mt-0.5 text-xs leading-relaxed">{current.hint}</p>
                </div>
              </div>
            )}

            {selectedIdx !== null && isRight && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
              >
                <p className="max-w-md text-xs leading-relaxed sm:text-sm">
                  <strong>Benar!</strong> {current.explanation}
                </p>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                >
                  <span>
                    {questionIdx + 1 < total ? 'Pertanyaan Berikutnya' : 'Lihat Hasil Checkpoint'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
