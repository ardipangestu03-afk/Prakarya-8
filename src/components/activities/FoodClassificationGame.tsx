import { useState, type DragEvent } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import type { FoodCategory } from '../../types/learning';
import { soundFx } from '../../utils/soundFx';

interface ClassificationItem {
  id: string;
  name: string;
  category: FoodCategory;
  clue: string;
}

const ITEMS: ClassificationItem[] = [
  { id: 'beras', name: 'Beras', category: 'serealia', clue: 'Bulir biji tanaman padi sumber pati utama.' },
  { id: 'singkong', name: 'Singkong', category: 'umbi', clue: 'Umbi akar memanjang berkulit cokelat bersisik.' },
  { id: 'kacang_hijau', name: 'Kacang Hijau', category: 'kacang', clue: 'Biji bulat hijau mengilap tinggi protein & folat.' },
  { id: 'jagung', name: 'Jagung', category: 'serealia', clue: 'Biji kuning tersusun di atas tongkol.' },
  { id: 'talas', name: 'Talas', category: 'umbi', clue: 'Umbi berserat cincin dengan daging putih keunguan.' },
  { id: 'kedelai', name: 'Kedelai', category: 'kacang', clue: 'Biji polong bahan utama tempe & tahu.' },
  { id: 'gandum', name: 'Gandum', category: 'serealia', clue: 'Serealia berprotein gluten bahan tepung terigu.' },
  { id: 'ubi_jalar', name: 'Ubi Jalar', category: 'umbi', clue: 'Umbi manis kaya beta-karoten dan antosianin.' },
  { id: 'kacang_tanah', name: 'Kacang Tanah', category: 'kacang', clue: 'Polong matang di dalam tanah, biji berkulit ari merah.' },
  { id: 'sorgum', name: 'Sorgum', category: 'serealia', clue: 'Serealia lokal tahan kekeringan dan bebas gluten.' },
  { id: 'kentang', name: 'Kentang', category: 'umbi', clue: 'Umbi batang bermata tunas kaya kalium.' },
  { id: 'kacang_merah', name: 'Kacang Merah', category: 'kacang', clue: 'Biji merah tua berbentuk ginjal kaya zat besi.' },
];

const BINS: { id: FoodCategory; title: string; subtitle: string; accent: string; bg: string }[] = [
  {
    id: 'serealia',
    title: 'Serealia',
    subtitle: 'Biji-bijian famili padi-padian (Poaceae)',
    accent: 'border-amber-300 text-amber-900',
    bg: 'bg-amber-50/60',
  },
  {
    id: 'umbi',
    title: 'Umbi-Umbian',
    subtitle: 'Organ penyimpan cadangan makanan di tanah',
    accent: 'border-purple-300 text-purple-900',
    bg: 'bg-purple-50/60',
  },
  {
    id: 'kacang',
    title: 'Kacang-Kacangan',
    subtitle: 'Biji polong sumber protein nabati (Fabaceae)',
    accent: 'border-emerald-300 text-emerald-900',
    bg: 'bg-emerald-50/60',
  },
];

interface Props {
  bestScore: number;
  onCompleteScore: (score: number) => void;
}

export default function FoodClassificationGame({ bestScore, onCompleteScore }: Props) {
  const [placed, setPlaced] = useState<Record<string, FoodCategory>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'hint';
    message: string;
  } | null>(null);

  const unplacedItems = ITEMS.filter((item) => !placed[item.id]);
  const completedCount = Object.keys(placed).length;
  const isFinished = completedCount === ITEMS.length;

  const finalScore = isFinished
    ? Math.max(50, Math.round(((ITEMS.length - mistakes * 0.5) / ITEMS.length) * 100))
    : 0;

  const assignToBin = (itemId: string, targetBin: FoodCategory) => {
    const item = ITEMS.find((i) => i.id === itemId);
    if (!item || placed[item.id]) return;

    setAttempts((a) => a + 1);
    if (item.category === targetBin) {
      soundFx.playCorrect();
      const nextPlaced = { ...placed, [item.id]: targetBin };
      setPlaced(nextPlaced);
      setSelectedId(null);
      setFeedback({
        type: 'success',
        message: `Benar! ${item.name} termasuk ${BINS.find((b) => b.id === targetBin)?.title}. ${item.clue}`,
      });

      if (Object.keys(nextPlaced).length === ITEMS.length) {
        const score = Math.max(50, Math.round(((ITEMS.length - mistakes * 0.5) / ITEMS.length) * 100));
        onCompleteScore(score);
      }
    } else {
      soundFx.playWrong();
      setMistakes((m) => m + 1);
      setFeedback({
        type: 'hint',
        message: `Belum tepat untuk ${item.name}. Petunjuk: ${item.clue} Coba pilih kelompok lain!`,
      });
    }
  };

  const handleDragStart = (e: DragEvent<HTMLButtonElement>, itemId: string) => {
    e.dataTransfer.setData('text/plain', itemId);
    setSelectedId(itemId);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, binId: FoodCategory) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('text/plain') || selectedId;
    if (itemId) assignToBin(itemId, binId);
  };

  const handleReset = () => {
    soundFx.playClick();
    setPlaced({});
    setSelectedId(null);
    setAttempts(0);
    setMistakes(0);
    setFeedback(null);
  };

  return (
    <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E0D4] pb-4">
        <div>
          <p className="text-xs font-medium text-emerald-700">Aktivitas 02 · Food Classification Challenge</p>
          <h3 className="mt-1 font-display text-xl font-bold text-stone-900">
            Kelompokkan 12 Bahan Pangan ke Kategori yang Tepat
          </h3>
          <p className="mt-1 text-sm text-stone-600">
            Seret (drag-and-drop) kartu bahan atau ketuk kartu lalu ketuk kotak kelompoknya.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right text-xs text-stone-600">
            <div>
              Tersusun: <span className="font-mono font-semibold tabular-nums text-stone-900">{completedCount}/{ITEMS.length}</span>
            </div>
            <div>
              Skor Terbaik: <span className="font-mono font-semibold tabular-nums text-emerald-700">{bestScore}</span>
            </div>
          </div>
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

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`mt-4 flex items-start gap-3 rounded-xl border p-3.5 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          ) : (
            <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          )}
          <p>{feedback.message}</p>
        </div>
      )}

      {/* Unplaced Items Pool */}
      {!isFinished ? (
        <div className="mt-5">
          <p className="text-xs font-semibold text-stone-500">
            Kartu Bahan Pangan ({unplacedItems.length} tersisa){selectedId ? ' — sekarang ketuk kotak tujuan di bawah' : ''}:
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {unplacedItems.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.id)}
                  onClick={() => {
                    soundFx.playClick();
                    setSelectedId(isSelected ? null : item.id);
                  }}
                  className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-semibold transition-transform cursor-grab active:cursor-grabbing ${
                    isSelected
                      ? 'border-emerald-700 bg-emerald-700 text-white -translate-y-0.5'
                      : 'border-[#E4E0D4] bg-[#FAFAF7] text-stone-800 hover:border-stone-400 hover:bg-white'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
          <p className="font-display text-lg font-bold text-emerald-950">
            Semua 12 Bahan Berhasil Dikelompokkan!
          </p>
          <p className="mt-1 text-sm text-emerald-800">
            Total percobaan: <span className="font-mono tabular-nums font-semibold">{attempts}</span> · Kekeliruan:{' '}
            <span className="font-mono tabular-nums font-semibold">{mistakes}</span> · Skor Aktivitas:{' '}
            <span className="font-mono tabular-nums font-bold text-emerald-900">{finalScore}/100</span>
          </p>
        </div>
      )}

      {/* Drop Zones */}
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {BINS.map((bin) => {
          const binItems = ITEMS.filter((i) => placed[i.id] === bin.id);
          return (
            <div
              key={bin.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, bin.id)}
              onClick={() => {
                if (selectedId) assignToBin(selectedId, bin.id);
              }}
              className={`min-h-[190px] rounded-xl border-2 border-dashed p-4 transition-colors ${bin.accent} ${bin.bg} ${
                selectedId ? 'cursor-pointer ring-2 ring-emerald-600/30 hover:ring-emerald-600' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-base font-bold">{bin.title}</h4>
                <span className="font-mono text-xs font-semibold tabular-nums">{binItems.length}/4</span>
              </div>
              <p className="mt-0.5 text-xs opacity-80">{bin.subtitle}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {binItems.map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-1 rounded-lg border border-black/10 bg-white px-2.5 py-1 text-xs font-semibold text-stone-800"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {item.name}
                  </span>
                ))}
                {binItems.length === 0 && (
                  <p className="mt-6 text-xs italic opacity-65">
                    Lepas atau ketuk di sini untuk memasukkan bahan {bin.title.toLowerCase()}.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {mistakes > 0 && !isFinished && (
        <div className="mt-3 flex items-center gap-1.5 text-xs text-stone-500">
          <XCircle className="h-3.5 w-3.5 text-amber-600" />
          <span>Kekeliruan sejauh ini: <span className="font-mono tabular-nums">{mistakes}</span> (baca petunjuk di atas sebelum mencoba lagi).</span>
        </div>
      )}
    </div>
  );
}
