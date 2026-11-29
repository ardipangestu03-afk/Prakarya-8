import { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../../types/learning';
import { soundFx } from '../../utils/soundFx';

interface QuizPanelProps {
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
  savedScore?: number;
  savedDone?: boolean;
  onFinish: (score: number, answers: Record<string, number>) => void;
}

export default function QuizPanel({
  title,
  subtitle,
  questions,
  savedScore = 0,
  savedDone = false,
  onFinish,
}: QuizPanelProps) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showHint, setShowHint] = useState(false);
  const [checkedCurrent, setCheckedCurrent] = useState(false);
  const [finished, setFinished] = useState(false);

  const current = questions[idx];
  const selectedOpt = answers[current.id];
  const isRight = selectedOpt === current.correctIndex;

  const handleSelectOption = (optIdx: number) => {
    if (checkedCurrent && isRight) return;
    setAnswers((prev) => ({ ...prev, [current.id]: optIdx }));
    setCheckedCurrent(true);
    if (optIdx === current.correctIndex) {
      soundFx.playCorrect();
    } else {
      soundFx.playWrong();
      setShowHint(true);
    }
  };

  const handleNext = () => {
    soundFx.playClick();
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setCheckedCurrent(false);
      setShowHint(false);
    } else {
      const correctTotal = questions.filter((q) => answers[q.id] === q.correctIndex).length;
      const finalScore = Math.round((correctTotal / questions.length) * 100);
      setFinished(true);
      onFinish(finalScore, answers);
    }
  };

  const handleRestart = () => {
    soundFx.playClick();
    setIdx(0);
    setAnswers({});
    setCheckedCurrent(false);
    setShowHint(false);
    setFinished(false);
  };

  const computedScore = Math.round(
    (questions.filter((q) => answers[q.id] === q.correctIndex).length / questions.length) * 100
  );

  return (
    <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E0D4] pb-4">
        <div>
          <p className="text-xs font-medium text-emerald-700">{subtitle}</p>
          <h2 className="mt-1 font-display text-xl font-bold text-stone-900 sm:text-2xl">{title}</h2>
        </div>

        <div className="flex items-center gap-3">
          {savedDone && (
            <span className="text-xs text-stone-600">
              Nilai Tersimpan: <strong className="font-mono tabular-nums text-emerald-700">{savedScore}/100</strong>
            </span>
          )}
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E4E0D4] bg-[#FAFAF7] px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ulangi Kuis</span>
          </button>
        </div>
      </div>

      {finished ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <p className="text-xs font-semibold text-emerald-800">Hasil Penilaian Otomatis</p>
            <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-emerald-950">
              {computedScore} <span className="text-lg font-medium text-emerald-700">/ 100</span>
            </p>
            <p className="mt-2 text-sm text-emerald-800">
              {computedScore >= 80
                ? 'Luar biasa! Kamu menguasai konsep serealia, umbi, kacang, teknik pengolahan, higiene K3, dan kewirausahaan pangan.'
                : 'Bagus sudah mencoba! Pelajari kembali pembahasan di bawah dan ulangi kuis untuk meningkatkan skormu.'}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-stone-900">Pembahasan Jawaban</h3>
            {questions.map((q, qIdx) => {
              const userAns = answers[q.id];
              const ok = userAns === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4 text-sm ${
                    ok ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200 bg-amber-50/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-stone-900">
                      {qIdx + 1}. {q.question}
                    </p>
                    <span
                      className={`shrink-0 text-xs font-semibold ${
                        ok ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {q.sourceType === 'inti' ? 'Materi Inti' : 'Pengayaan'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-stone-700">
                    <strong>Jawaban Tepat:</strong> {q.options[q.correctIndex]}
                  </p>
                  <p className="mt-1 text-xs text-stone-600">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
            <span>
              {current.topic} ·{' '}
              <strong className={current.sourceType === 'inti' ? 'text-emerald-800' : 'text-amber-800'}>
                {current.sourceType === 'inti' ? 'Evaluasi Inti' : 'Pengayaan'}
              </strong>
            </span>
            <span className="font-mono font-semibold tabular-nums">
              Soal {idx + 1} / {questions.length}
            </span>
          </div>

          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E0D4]">
            <div
              className="h-full bg-emerald-700 transition-transform"
              style={{ width: `${((idx + 1) / questions.length) * 100}%` }}
            />
          </div>

          <p className="mt-5 text-base font-semibold leading-relaxed text-stone-900">
            {current.question}
          </p>

          <div className="mt-4 space-y-2.5">
            {current.options.map((opt, optIdx) => {
              const isPicked = selectedOpt === optIdx;
              const isCorrectOpt = optIdx === current.correctIndex;
              let style = 'border-[#E4E0D4] bg-[#FAFAF7] text-stone-800 hover:border-emerald-600 hover:bg-white';
              if (checkedCurrent && isPicked && isCorrectOpt) {
                style = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
              } else if (checkedCurrent && isPicked && !isCorrectOpt) {
                style = 'border-red-300 bg-red-50 text-red-900';
              }
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => handleSelectOption(optIdx)}
                  className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${style}`}
                >
                  <span>
                    <strong className="mr-2 font-mono text-xs">{String.fromCharCode(65 + optIdx)}.</strong>
                    {opt}
                  </span>
                  {checkedCurrent && isPicked && isCorrectOpt && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                  )}
                  {checkedCurrent && isPicked && !isCorrectOpt && (
                    <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                  )}
                </button>
              );
            })}
          </div>

          {showHint && !isRight && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
              <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">Jawaban belum tepat — coba pilih opsi yang lebih sesuai!</p>
                <p className="mt-0.5 text-xs">Petunjuk: {current.hint}</p>
              </div>
            </div>
          )}

          {checkedCurrent && isRight && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="max-w-2xl">
                <strong>Benar!</strong> {current.explanation}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[42px] rounded-xl bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                {idx + 1 < questions.length ? 'Soal Berikutnya' : 'Selesai & Hitung Nilai'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
