import { useState } from 'react';
import { Award, CheckCircle2, Lock, RotateCcw } from 'lucide-react';
import { BADGES, MODULE_METADATA } from '../../data/curriculumData';
import type { AppRoute, StudentProgress } from '../../types/learning';
import { soundFx } from '../../utils/soundFx';

interface Props {
  progress: StudentProgress;
  overallPercent: number;
  onUpdateReflection: (note: string) => void;
  onResetProgress: () => void;
  onNavigate: (route: AppRoute) => void;
}

export default function ResultsView({
  progress,
  overallPercent,
  onUpdateReflection,
  onResetProgress,
  onNavigate,
}: Props) {
  const [confirmReset, setConfirmReset] = useState(false);

  const scoreRows = [
    { label: 'Tes Diagnostik Awal', value: progress.diagnosticDone ? progress.diagnosticScore : null },
    { label: 'Food Classification Challenge', value: progress.activityScores.classification || null },
    { label: 'Nutrition Detective', value: progress.activityScores.nutrition || null },
    { label: 'Cooking Technique Simulator', value: progress.activityScores.techniqueSim || null },
    { label: 'Praktik Bakwan Jagung Manis', value: progress.activityScores.cookingBakwan || null },
    { label: 'Praktik Getuk Lindri Pelangi', value: progress.activityScores.cookingGetuk || null },
    { label: 'Praktik Sari Kacang Hijau Jahe', value: progress.activityScores.cookingSari || null },
    { label: 'Food Production Puzzle', value: progress.activityScores.productionPuzzle || null },
    { label: 'Hygiene & Safety (K3) Challenge', value: progress.activityScores.hygieneChallenge || null },
    { label: 'Foodpreneur Challenge (HPP)', value: progress.activityScores.foodpreneur || null },
    { label: 'Evaluasi Akhir Otomatis', value: progress.evaluationDone ? progress.evaluationScore : null },
  ];

  const completedScores = scoreRows.filter((r) => r.value !== null).map((r) => r.value as number);
  const averageScore =
    completedScores.length > 0
      ? Math.round(completedScores.reduce((a, b) => a + b, 0) / completedScores.length)
      : 0;

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header Summary */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
        <div>
          <p className="text-xs font-medium text-emerald-700">
            Tahap 12 · Hasil Belajar, Skor & Refleksi Pembelajaran
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-stone-900 sm:text-3xl">
            Portofolio Belajar {progress.studentName || 'Peserta Didik'}
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Data progres dan nilai disimpan secara lokal di peramban perangkat ini.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-4 py-2.5 text-center">
            <p className="text-[11px] text-stone-500">Progres Belajar</p>
            <p className="font-mono text-xl font-bold tabular-nums text-emerald-800">{overallPercent}%</p>
          </div>
          <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-4 py-2.5 text-center">
            <p className="text-[11px] text-stone-500">Rata-rata Skor</p>
            <p className="font-mono text-xl font-bold tabular-nums text-stone-900">{averageScore}</p>
          </div>
        </div>
      </div>

      {/* Scores Table & Badges */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6 lg:col-span-6">
          <h2 className="font-display text-lg font-bold text-stone-900">Rekap Skor Aktivitas & Evaluasi</h2>
          <div className="mt-3 divide-y divide-[#E4E0D4] text-sm">
            {scoreRows.map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3 py-2.5">
                <span className="text-stone-700">{row.label}</span>
                {row.value !== null ? (
                  <span className="font-mono font-semibold tabular-nums text-emerald-800">
                    {row.value} / 100
                  </span>
                ) : (
                  <span className="text-xs text-stone-400">Belum dikerjakan</span>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-[#E4E0D4] pt-4">
            <p className="text-xs font-semibold text-stone-700">
              Status Penyelesaian Modul ({progress.completedModules.length}/{MODULE_METADATA.length})
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {MODULE_METADATA.map((m) => {
                const done = progress.completedModules.includes(m.id);
                return (
                  <span
                    key={m.id}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                      done
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-[#E4E0D4] bg-[#FAFAF7] text-stone-500'
                    }`}
                  >
                    {done && <CheckCircle2 className="h-3 w-3 text-emerald-700" />}
                    {m.code}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Educational Badges */}
        <div className="space-y-5 lg:col-span-6">
          <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-stone-900">
              <Award className="h-5 w-5 text-amber-700" />
              <span>Lencana Pencapaian Belajar ({progress.unlockedBadges.length}/{BADGES.length})</span>
            </h2>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {BADGES.map((badge) => {
                const unlocked = progress.unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`rounded-xl border p-3.5 ${
                      unlocked ? 'border-emerald-300 bg-emerald-50/50' : 'border-[#E4E0D4] bg-[#FAFAF7] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-stone-900">{badge.title}</span>
                      {unlocked ? (
                        <Award className="h-4 w-4 shrink-0 text-emerald-700" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-stone-600">{badge.description}</p>
                    <p className="mt-1.5 text-[11px] font-semibold text-stone-500">{badge.criteriaText}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Learning Reflection */}
          <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
            <h2 className="font-display text-base font-bold text-stone-900">Refleksi Pembelajaran Siswa</h2>
            <p className="mt-1 text-xs text-stone-600">
              Tuliskan hal paling berkesan yang kamu pelajari tentang serealia, umbi, kacang, teknik pengolahan, atau ide wirausaha pangan:
            </p>
            <textarea
              rows={3}
              value={progress.reflectionNote}
              onChange={(e) => onUpdateReflection(e.target.value)}
              placeholder="Contoh: Saya baru memahami mengapa singkong harus dihaluskan saat masih hangat untuk getuk dan pentingnya K3 saat deep frying..."
              className="mt-2.5 w-full rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-3 text-sm text-stone-900"
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="min-h-[40px] rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Kembali ke Menu Utama
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E4E0D4] bg-white px-3.5 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Progres Lokal</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="min-h-[38px] rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
                  >
                    Ya, Hapus Progres
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[38px] rounded-lg border border-[#E4E0D4] px-3 py-1.5 text-xs font-semibold text-stone-700 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
