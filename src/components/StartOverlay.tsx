import React from 'react';
import {
  ASPIRATION_LABELS,
  AspirationId,
  CareerData,
  CharacterStyle,
  GamePhase,
  HOUSE_STAGES,
  HairStyleId,
  HatStyleId,
  JOB_SPECS,
  OUTFIT_LABELS,
  OutfitStyleId,
  SKIN_TONES,
  VEHICLE_SPECS,
} from '../types/game';

interface StartOverlayProps {
  phase: GamePhase;
  career: CareerData;
  onStart: () => void;
  onOpenGarage: () => void;
  onUpdateCharacter: (style: CharacterStyle) => void;
}

const HAIR_OPTIONS: { id: HairStyleId; label: string }[] = [
  { id: 'fade', label: 'Low Fade' },
  { id: 'afro', label: 'Full Afro' },
  { id: 'braids', label: 'Braids' },
  { id: 'bald', label: 'Clean Bald' },
];

const HAT_OPTIONS: { id: HatStyleId; label: string }[] = [
  { id: 'none', label: 'No Hat' },
  { id: 'yellow_cap', label: '042 Cap' },
  { id: 'traditional_red', label: 'Igbo Red Cap' },
];

export const StartOverlay: React.FC<StartOverlayProps> = ({
  phase,
  career,
  onStart,
  onOpenGarage,
  onUpdateCharacter,
}) => {
  if (phase !== 'title') return null;

  const activeSpec = VEHICLE_SPECS[career.activeVehicle];
  const houseSpec = HOUSE_STAGES[career.houseStage] ?? HOUSE_STAGES[0];
  const jobSpec = JOB_SPECS[career.activeJob];
  const style = career.character;

  const updateField = <K extends keyof CharacterStyle>(key: K, val: CharacterStyle[K]) => {
    onUpdateCharacter({ ...style, [key]: val });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#0d1118]/95 p-6 sm:p-7 text-slate-100 shadow-2xl">
        <div className="text-xs font-medium text-emerald-400">
          042 Coal City · Endless 3D Life Simulation
        </div>
        <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Enugu State Live
        </h1>
        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300">
          Step out on foot from Independence Layout with your personal car parked outside. Walk into furnished 3D interiors, handle EEDC outages, furnish your home, network with 042 contacts, or cruise anywhere across Enugu.
        </p>

        {/* Citizen Customizer */}
        <div className="mt-4 space-y-3 rounded-xl border border-white/10 bg-slate-900/75 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-300">Customize Your 042 Citizen</span>
            <span className="text-[11px] text-slate-400">Updates live in 3D behind this card</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-medium text-slate-400">Citizen Name</label>
              <input
                type="text"
                maxLength={20}
                value={style.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Enter name"
                className="mt-1 w-full rounded-lg border border-white/12 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400">
                Life Aspiration
              </label>
              <select
                value={style.aspiration}
                onChange={(e) => updateField('aspiration', e.target.value as AspirationId)}
                className="mt-1 w-full rounded-lg border border-white/12 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                {(Object.keys(ASPIRATION_LABELS) as AspirationId[]).map((asp) => (
                  <option key={asp} value={asp}>
                    {ASPIRATION_LABELS[asp]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <div className="text-[11px] font-medium text-slate-400">Skin Tone</div>
              <div className="mt-1.5 flex items-center gap-2">
                {SKIN_TONES.map((tone) => (
                  <button
                    key={tone.hex}
                    type="button"
                    title={tone.label}
                    onClick={() => updateField('skinHex', tone.hex)}
                    className={`h-7 w-7 rounded-lg border-2 transition-transform ${
                      style.skinHex === tone.hex
                        ? 'scale-110 border-amber-400'
                        : 'border-white/20 hover:border-white/50'
                    }`}
                    style={{ backgroundColor: tone.css }}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-slate-400">Hairstyle</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {HAIR_OPTIONS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => updateField('hairStyle', h.id)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                      style.hairStyle === h.id
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-slate-400">Cap / Hat</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {HAT_OPTIONS.map((hat) => (
                  <button
                    key={hat.id}
                    type="button"
                    onClick={() => updateField('hatStyle', hat.id)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                      style.hatStyle === hat.id
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {hat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="text-[11px] font-medium text-slate-400">Starter Outfit</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {(Object.keys(OUTFIT_LABELS) as OutfitStyleId[]).map((oid) => (
                <button
                  key={oid}
                  type="button"
                  onClick={() => updateField('outfitStyle', oid)}
                  className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                    style.outfitStyle === oid
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-white/10 bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: OUTFIT_LABELS[oid].primaryCss }}
                  />
                  <span>{OUTFIT_LABELS[oid].label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Keybinds Summary */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-xl border border-white/10 bg-slate-900/60 p-3 text-xs text-slate-300">
          <div>
            <span className="font-semibold text-white">Move:</span> WASD / Arrows
          </div>
          <div>
            <span className="font-semibold text-white">Sprint / Boost:</span> Shift
          </div>
          <div>
            <span className="font-semibold text-white">Enter / Sit / Act:</span> E Key
          </div>
          <div>
            <span className="font-semibold text-white">Board / Exit:</span> F Key
          </div>
          <div>
            <span className="font-semibold text-amber-300">042 Smartphone:</span> P Key
          </div>
          <div>
            <span className="font-semibold text-white">Car Horn:</span> Space
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            {style.name || 'Citizen'} · {jobSpec.title} · {activeSpec.name} · {houseSpec.name}
          </span>
          <span className="font-mono-tabular text-emerald-400">
            Cash ₦{career.naira.toLocaleString()} · Bank ₦{career.bankBalance.toLocaleString()}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onStart}
            className="flex-1 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap"
          >
            Start Living in Enugu
          </button>
          <button
            type="button"
            onClick={onOpenGarage}
            className="rounded-xl border border-white/15 bg-slate-800 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            Dealership
          </button>
        </div>
      </div>
    </div>
  );
};
