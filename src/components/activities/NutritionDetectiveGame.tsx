import { useState } from 'react';
import { CheckCircle2, RotateCcw, Search } from 'lucide-react';
import { soundFx } from '../../utils/soundFx';

interface DetectiveCase {
  id: string;
  clueTitle: string;
  physicalTrait: string;
  nutrientTrait: string;
  answerId: string;
  options: { id: string; label: string }[];
  explanation: string;
}

const CASES: DetectiveCase[] = [
  {
    id: 'det_1',
    clueTitle: 'Kasus 1 · Bahan Pangan Tinggi Protein Fermentasi',
    physicalTrait: 'Biji oval kuning pucat dalam polong berbulu halus dengan garis hilum gelap.',
    nutrientTrait: 'Protein nabati sangat tinggi (±35–40 g/100 g), kalsium, dan isoflavon. Bahan utama tempe dan tahu.',
    answerId: 'kedelai',
    options: [
      { id: 'kedelai', label: 'Kedelai' },
      { id: 'beras', label: 'Beras' },
      { id: 'singkong', label: 'Singkong' },
      { id: 'kentang', label: 'Kentang' },
    ],
    explanation: 'Tepat! Kedelai memiliki kandungan protein nabati tertinggi di antara kacang-kacangan dan difermentasi menjadi tempe.',
  },
  {
    id: 'det_2',
    clueTitle: 'Kasus 2 · Umbi Warna Cerah Kaya Antioksidan',
    physicalTrait: 'Umbi akar lonjong meruncing di kedua ujung; daging berwarna jingga cerah atau ungu pekat.',
    nutrientTrait: 'Sangat kaya beta-karoten (provitamin A) pada varietas jingga dan antosianin pada varietas ungu.',
    answerId: 'ubi_jalar',
    options: [
      { id: 'talas', label: 'Talas' },
      { id: 'ubi_jalar', label: 'Ubi Jalar' },
      { id: 'kacang_tanah', label: 'Kacang Tanah' },
      { id: 'gandum', label: 'Gandum' },
    ],
    explanation: 'Benar! Pigmen jingga pada ubi jalar menandakan tingginya beta-karoten, sedangkan pigmen ungu berasal dari antosianin.',
  },
  {
    id: 'det_3',
    clueTitle: 'Kasus 3 · Serealia Lokal Bebas Gluten',
    physicalTrait: 'Tanaman tahan kering dengan malai padat di pucuk berisi butiran bulat cokelat-kemerahan.',
    nutrientTrait: 'Mengandung karbohidrat kompleks, zat besi (±4,4 mg/100 g), antioksidan tanin, dan bebas protein gluten.',
    answerId: 'sorgum',
    options: [
      { id: 'gandum', label: 'Gandum' },
      { id: 'sorgum', label: 'Sorgum' },
      { id: 'kacang_merah', label: 'Kacang Merah' },
      { id: 'kentang', label: 'Kentang' },
    ],
    explanation: 'Pintar! Berbeda dengan gandum yang kaya gluten, sorgum adalah serealia lokal bebas gluten yang kaya zat besi.',
  },
  {
    id: 'det_4',
    clueTitle: 'Kasus 4 · Umbi Bercincin yang Perlu Penanganan Khusus',
    physicalTrait: 'Umbi silinder berkulit cokelat berserat dengan garis cincin ruas; daging putih berbintik ungu.',
    nutrientTrait: 'Karbohidrat mudah cerna, serat pangan, dan kalium tinggi; mentahnya bergetah kristal kalsium oksalat.',
    answerId: 'talas',
    options: [
      { id: 'talas', label: 'Talas' },
      { id: 'jagung', label: 'Jagung' },
      { id: 'kacang_hijau', label: 'Kacang Hijau' },
      { id: 'beras', label: 'Beras' },
    ],
    explanation: 'Benar! Talas harus dicuci dengan air garam dan dimasak matang untuk menghilangkan rasa gatal dari kalsium oksalat.',
  },
  {
    id: 'det_5',
    clueTitle: 'Kasus 5 · Polong Bawah Tanah Kaya Lemak Sehat',
    physicalTrait: 'Polong berpinggang bertekstur jaring yang tumbuh di dalam tanah, berisi biji berkulit ari kemerahan.',
    nutrientTrait: 'Kaya lemak tak jenuh (±48 g/100 g), protein nabati (±25 g), dan vitamin E.',
    answerId: 'kacang_tanah',
    options: [
      { id: 'kacang_merah', label: 'Kacang Merah' },
      { id: 'kacang_tanah', label: 'Kacang Tanah' },
      { id: 'singkong', label: 'Singkong' },
      { id: 'sorgum', label: 'Sorgum' },
    ],
    explanation: 'Tepat! Kacang tanah tinggi lemak tak jenuh dan protein nabati, cocok disangrai (roasting) untuk bumbu pecel maupun camilan.',
  },
];

interface Props {
  bestScore: number;
  onCompleteScore: (score: number) => void;
}

export default function NutritionDetectiveGame({ bestScore, onCompleteScore }: Props) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [solvedCount, setSolvedCount] = useState(0);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [hadWrongOnCurrent, setHadWrongOnCurrent] = useState(false);
  const [finished, setFinished] = useState(false);

  const current = CASES[step];
  const isCorrect = selected === current.answerId;

  const handleChoose = (optId: string) => {
    if (isCorrect) return;
    setSelected(optId);
    if (optId === current.answerId) {
      soundFx.playCorrect();
      if (!hadWrongOnCurrent) {
        setFirstTryCount((c) => c + 1);
      }
      setSolvedCount((c) => c + 1);
    } else {
      soundFx.playWrong();
      setHadWrongOnCurrent(true);
    }
  };

  const handleNext = () => {
    soundFx.playClick();
    if (step + 1 < CASES.length) {
      setStep((s) => s + 1);
      setSelected(null);
      setHadWrongOnCurrent(false);
    } else {
      const score = Math.round((firstTryCount / CASES.length) * 100);
      setFinished(true);
      onCompleteScore(Math.max(60, score));
    }
  };

  const handleReset = () => {
    soundFx.playClick();
    setStep(0);
    setSelected(null);
    setSolvedCount(0);
    setFirstTryCount(0);
    setHadWrongOnCurrent(false);
    setFinished(false);
  };

  return (
    <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E0D4] pb-4">
        <div>
          <p className="text-xs font-medium text-emerald-700">Aktivitas 03 · Nutrition Detective</p>
          <h3 className="mt-1 font-display text-xl font-bold text-stone-900">
            Cocokkan Ciri Fisik & Kandungan Gizi Bahan Pangan
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-stone-600">
            Skor Terbaik: <strong className="font-mono tabular-nums text-emerald-700">{bestScore}</strong>
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E4E0D4] bg-[#FAFAF7] px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ulangi</span>
          </button>
        </div>
      </div>

      {finished ? (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <p className="font-display text-xl font-bold text-emerald-950">
            Investigasi Gizi Selesai!
          </p>
          <p className="mt-2 text-sm text-emerald-800">
            Kamu menebak tepat pada percobaan pertama sebanyak{' '}
            <span className="font-mono font-bold tabular-nums">{firstTryCount}/{CASES.length}</span> kasus.
            Skor: <span className="font-mono font-bold tabular-nums">{Math.max(60, Math.round((firstTryCount / CASES.length) * 100))}/100</span>
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 min-h-[44px] rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            Mainkan Ulang
          </button>
        </div>
      ) : (
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span className="font-semibold text-stone-800">{current.clueTitle}</span>
            <span className="font-mono tabular-nums">Kasus {step + 1} / {CASES.length}</span>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-stone-500">
                <Search className="h-3.5 w-3.5 text-amber-700" />
                <span>Petunjuk Ciri Fisik</span>
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-800">{current.physicalTrait}</p>
            </div>
            <div className="rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] p-4">
              <p className="text-xs font-semibold text-stone-500">Petunjuk Kandungan Gizi</p>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-800">{current.nutrientTrait}</p>
            </div>
          </div>

          <p className="mt-5 text-sm font-semibold text-stone-900">Bahan pangan apakah yang dimaksud?</p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {current.options.map((opt) => {
              const isPicked = selected === opt.id;
              const isRight = opt.id === current.answerId;
              let btnStyle = 'border-[#E4E0D4] bg-white text-stone-800 hover:border-emerald-600 hover:bg-emerald-50/40';
              if (isPicked && isRight) {
                btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
              } else if (isPicked && !isRight) {
                btnStyle = 'border-red-300 bg-red-50 text-red-900';
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChoose(opt.id)}
                  className={`flex min-h-[48px] items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${btnStyle}`}
                >
                  <span>{opt.label}</span>
                  {isPicked && isRight && <CheckCircle2 className="h-4 w-4 text-emerald-700" />}
                </button>
              );
            })}
          </div>

          {selected && (
            <div
              className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
                isCorrect
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              <p className="max-w-2xl">
                {isCorrect
                  ? current.explanation
                  : 'Belum tepat! Perhatikan kembali ciri fisik atau zat gizi yang ditonjolkan pada kartu petunjuk, lalu coba pilihan lain.'}
              </p>
              {isCorrect && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[42px] rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                >
                  {step + 1 < CASES.length ? 'Kasus Berikutnya' : 'Lihat Skor Akhir'}
                </button>
              )}
            </div>
          )}
          <p className="sr-only">Kasus terselesaikan: {solvedCount}</p>
        </div>
      )}
    </div>
  );
}
