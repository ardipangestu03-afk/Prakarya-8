import { useState } from 'react';
import { Calculator, CheckCircle2, Package, Store, TrendingUp } from 'lucide-react';
import { COOKING_TECHNIQUES } from '../../data/curriculumData';
import type { FoodCategory, FoodpreneurPlan } from '../../types/learning';
import { soundFx } from '../../utils/soundFx';

interface Props {
  initialPlan: FoodpreneurPlan;
  bestScore: number;
  onSavePlan: (plan: FoodpreneurPlan, score: number) => void;
}

const INGREDIENT_SUGGESTIONS: Record<FoodCategory, string[]> = {
  serealia: ['Jagung Manis', 'Beras Merah / Ketan', 'Gandum (Terigu)', 'Sorgum'],
  umbi: ['Singkong', 'Ubi Jalar Ungu / Jingga', 'Kentang', 'Talas'],
  kacang: ['Kacang Hijau', 'Kedelai (Tempe/Susu)', 'Kacang Tanah', 'Kacang Merah'],
};

const PACKAGING_OPTIONS = [
  'Standing pouch food-grade berlabel gizi & tanggal kedaluwarsa',
  'Kotak kertas kraft food-grade dengan jendela mika bening & stiker merek',
  'Botol PET food-grade bersegel higienis dengan label komposisi',
  'Besek bambu / daun pisang higienis berlapis kertas minyak',
];

const CHANNEL_OPTIONS = [
  'Kantin Sekolah',
  'Bazar & Kegiatan OSIS',
  'Media Sosial & WhatsApp',
  'Titip Jual Warung/Toko Sekitar',
];

function formatRupiah(val: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export default function FoodpreneurChallenge({ initialPlan, bestScore, onSavePlan }: Props) {
  const [plan, setPlan] = useState<FoodpreneurPlan>(initialPlan);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const totalCost = Math.max(0, plan.ingredientCost) + Math.max(0, plan.packagingCost) + Math.max(0, plan.operationalCost);
  const portions = Math.max(1, plan.portionCount);
  const hppPerUnit = totalCost / portions;
  const sellingPrice = hppPerUnit * (1 + Math.max(0, plan.marginPercent) / 100);
  const roundedSellingPrice = Math.ceil(sellingPrice / 500) * 500;
  const profitPerUnit = roundedSellingPrice - hppPerUnit;
  const totalProfit = profitPerUnit * portions;

  const toggleChannel = (ch: string) => {
    soundFx.playClick();
    setPlan((prev) => {
      const exists = prev.marketingChannels.includes(ch);
      return {
        ...prev,
        marketingChannels: exists
          ? prev.marketingChannels.filter((c) => c !== ch)
          : [...prev.marketingChannels, ch],
      };
    });
  };

  const handleSaveAndEvaluate = () => {
    const checks = [
      plan.productName.trim().length >= 4,
      plan.mainIngredient.trim().length >= 2,
      plan.targetConsumer.trim().length >= 4,
      plan.portionCount >= 5,
      totalCost > 0,
      plan.marginPercent >= 10 && plan.marginPercent <= 100,
      plan.marketingChannels.length >= 1,
      plan.tagline.trim().length >= 4,
    ];
    const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);
    if (score >= 80) soundFx.playCorrect();
    else soundFx.playClick();
    onSavePlan(plan, score);
    setSavedFeedback(
      score >= 80
        ? `Rancangan usaha "${plan.productName}" tersimpan! Kelayakan rancangan: ${score}/100. HPP per porsi ${formatRupiah(hppPerUnit)} dan harga jual ${formatRupiah(roundedSellingPrice)} menghasilkan estimasi laba total ${formatRupiah(totalProfit)}.`
        : `Rancangan tersimpan dengan skor ${score}/100. Lengkapi seluruh kolom nama produk, target konsumen, biaya, dan minimal 1 saluran pemasaran agar mencapai skor ≥ 80.`
    );
  };

  return (
    <div className="rounded-2xl border border-[#E4E0D4] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E0D4] pb-4">
        <div>
          <p className="text-xs font-medium text-emerald-700">Aktivitas 08 · Foodpreneur Challenge (Pengayaan Kewirausahaan)</p>
          <h3 className="mt-1 font-display text-xl font-bold text-stone-900">
            Rancang Produk Pangan Inovatif & Hitung HPP
          </h3>
          <p className="mt-1 text-sm text-stone-600">
            Pilih bahan lokal, tentukan teknik dan kemasan higienis, lalu hitung Harga Pokok Produksi (HPP) serta harga jualnya.
          </p>
        </div>
        <div className="text-right text-xs text-stone-600">
          Skor Rancangan: <strong className="font-mono text-sm tabular-nums text-emerald-700">{bestScore}/100</strong>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Product & Marketing Form */}
        <div className="space-y-5 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700" htmlFor="fp-name">
                Nama Produk Inovatif
              </label>
              <input
                id="fp-name"
                type="text"
                value={plan.productName}
                onChange={(e) => setPlan({ ...plan, productName: e.target.value })}
                placeholder="Contoh: Keripik Talas Renyah"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-3.5 text-sm text-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700" htmlFor="fp-cat">
                Kelompok Bahan Baku
              </label>
              <select
                id="fp-cat"
                value={plan.baseCategory}
                onChange={(e) => {
                  const cat = e.target.value as FoodCategory;
                  setPlan({
                    ...plan,
                    baseCategory: cat,
                    mainIngredient: INGREDIENT_SUGGESTIONS[cat][0],
                  });
                }}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-3.5 text-sm text-stone-900"
              >
                <option value="serealia">Serealia (Beras, Jagung, Gandum, Sorgum)</option>
                <option value="umbi">Umbi-umbian (Singkong, Ubi Jalar, Kentang, Talas)</option>
                <option value="kacang">Kacang-kacangan (Kacang Tanah, Hijau, Kedelai, Merah)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700" htmlFor="fp-ing">
                Bahan Utama Pilihan
              </label>
              <select
                id="fp-ing"
                value={plan.mainIngredient}
                onChange={(e) => setPlan({ ...plan, mainIngredient: e.target.value })}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-3.5 text-sm text-stone-900"
              >
                {INGREDIENT_SUGGESTIONS[plan.baseCategory].map((ing) => (
                  <option key={ing} value={ing}>
                    {ing}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700" htmlFor="fp-tech">
                Teknik Pengolahan Utama
              </label>
              <select
                id="fp-tech"
                value={plan.techniqueId}
                onChange={(e) => setPlan({ ...plan, techniqueId: e.target.value })}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-3.5 text-sm text-stone-900"
              >
                {COOKING_TECHNIQUES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700" htmlFor="fp-pack">
              Pilihan Kemasan Higienis (Food Grade)
            </label>
            <select
              id="fp-pack"
              value={plan.packagingType}
              onChange={(e) => setPlan({ ...plan, packagingType: e.target.value })}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-3.5 text-sm text-stone-900"
            >
              {PACKAGING_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700" htmlFor="fp-target">
                Target Konsumen
              </label>
              <input
                id="fp-target"
                type="text"
                value={plan.targetConsumer}
                onChange={(e) => setPlan({ ...plan, targetConsumer: e.target.value })}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-3.5 text-sm text-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700" htmlFor="fp-tag">
                Slogan / Tagline Promosi
              </label>
              <input
                id="fp-tag"
                type="text"
                value={plan.tagline}
                onChange={(e) => setPlan({ ...plan, tagline: e.target.value })}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E4E0D4] bg-[#FAFAF7] px-3.5 text-sm text-stone-900"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-stone-700">Strategi Saluran Pemasaran</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CHANNEL_OPTIONS.map((ch) => {
                const active = plan.marketingChannels.includes(ch);
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => toggleChannel(ch)}
                    className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                        : 'border-[#E4E0D4] bg-[#FAFAF7] text-stone-600 hover:bg-white'
                    }`}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Interactive HPP Calculator & Label Preview */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-[#E4E0D4] bg-[#FAFAF7] p-5">
            <h4 className="flex items-center gap-2 font-display text-base font-bold text-stone-900">
              <Calculator className="h-4 w-4 text-emerald-700" />
              <span>Kalkulator HPP & Harga Jual</span>
            </h4>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-stone-600" htmlFor="fp-cost-ing">
                  Biaya Bahan (Rp)
                </label>
                <input
                  id="fp-cost-ing"
                  type="number"
                  min={0}
                  step={1000}
                  value={plan.ingredientCost}
                  onChange={(e) => setPlan({ ...plan, ingredientCost: Number(e.target.value) })}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E4E0D4] bg-white px-3 font-mono tabular-nums text-stone-900"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-600" htmlFor="fp-cost-pack">
                  Biaya Kemasan (Rp)
                </label>
                <input
                  id="fp-cost-pack"
                  type="number"
                  min={0}
                  step={1000}
                  value={plan.packagingCost}
                  onChange={(e) => setPlan({ ...plan, packagingCost: Number(e.target.value) })}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E4E0D4] bg-white px-3 font-mono tabular-nums text-stone-900"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-600" htmlFor="fp-cost-op">
                  Gas / Listrik (Rp)
                </label>
                <input
                  id="fp-cost-op"
                  type="number"
                  min={0}
                  step={1000}
                  value={plan.operationalCost}
                  onChange={(e) => setPlan({ ...plan, operationalCost: Number(e.target.value) })}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E4E0D4] bg-white px-3 font-mono tabular-nums text-stone-900"
                />
              </div>
              <div>
                <label className="font-semibold text-stone-600" htmlFor="fp-portion">
                  Jumlah Porsi/Bungkus
                </label>
                <input
                  id="fp-portion"
                  type="number"
                  min={1}
                  value={plan.portionCount}
                  onChange={(e) => setPlan({ ...plan, portionCount: Math.max(1, Number(e.target.value)) })}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#E4E0D4] bg-white px-3 font-mono tabular-nums text-stone-900"
                />
              </div>
            </div>

            <div className="mt-3">
              <div className="flex justify-between text-xs font-semibold text-stone-700">
                <label htmlFor="fp-margin">Target Laba (Margin)</label>
                <span className="font-mono tabular-nums text-emerald-700">{plan.marginPercent}%</span>
              </div>
              <input
                id="fp-margin"
                type="range"
                min={10}
                max={80}
                step={5}
                value={plan.marginPercent}
                onChange={(e) => setPlan({ ...plan, marginPercent: Number(e.target.value) })}
                className="mt-1.5 w-full accent-emerald-700 cursor-pointer"
              />
            </div>

            {/* Live Financial Summary */}
            <div className="mt-4 space-y-2 border-t border-[#E4E0D4] pt-3 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-600">Total Biaya Produksi</span>
                <span className="font-mono font-semibold tabular-nums text-stone-900">
                  {formatRupiah(totalCost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">HPP per Porsi</span>
                <span className="font-mono font-semibold tabular-nums text-stone-900">
                  {formatRupiah(hppPerUnit)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Rekomendasi Harga Jual</span>
                <span className="font-mono text-base font-bold tabular-nums text-emerald-800">
                  {formatRupiah(roundedSellingPrice)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E4E0D4] pt-2 text-xs">
                <span className="inline-flex items-center gap-1 text-stone-600">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-700" /> Estimasi Laba Bersih ({portions} porsi)
                </span>
                <span className="font-mono font-bold tabular-nums text-emerald-700">
                  {formatRupiah(totalProfit)}
                </span>
              </div>
            </div>
          </div>

          {/* Packaging Label Preview */}
          <div className="rounded-2xl border border-[#E4E0D4] bg-white p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-stone-500">
              <Package className="h-3.5 w-3.5 text-amber-700" />
              <span>Pratinjau Label Kemasan Produk</span>
            </p>
            <div className="mt-2.5 rounded-xl border border-dashed border-stone-300 bg-[#FAFAF7] p-4 text-center">
              <p className="font-display text-lg font-bold text-stone-900">
                {plan.productName || 'Nama Produkmu'}
              </p>
              <p className="mt-0.5 text-xs italic text-stone-600">“{plan.tagline || 'Tagline produk'}”</p>
              <p className="mt-2 text-[11px] text-stone-500">
                Bahan Utama: {plan.mainIngredient} · Kemasan Food-Grade · {formatRupiah(roundedSellingPrice)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveAndEvaluate}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            <Store className="h-4 w-4" />
            <span>Simpan & Nilai Rancangan Usaha</span>
          </button>

          {savedFeedback && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <p>{savedFeedback}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
