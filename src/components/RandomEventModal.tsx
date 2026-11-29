import React from 'react';
import { BellRing } from 'lucide-react';
import { RandomEventChoice, RandomEventSpec } from '../types/game';

interface RandomEventModalProps {
  event: RandomEventSpec;
  naira: number;
  bankBalance: number;
  onSelectChoice: (choice: RandomEventChoice) => void;
}

export const RandomEventModal: React.FC<RandomEventModalProps> = ({
  event,
  naira,
  bankBalance,
  onSelectChoice,
}) => {
  const totalFunds = naira + bankBalance;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md rounded-2xl border border-amber-400/35 bg-[#0f141d] p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center gap-2.5 text-xs font-semibold text-amber-400">
          <BellRing className="h-4 w-4 shrink-0" />
          <span>042 Street Alert · From {event.sender}</span>
        </div>
        <h3 className="mt-2 font-display text-xl font-bold text-white">{event.title}</h3>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{event.description}</p>

        <div className="mt-5 space-y-2.5">
          {event.choices.map((choice, idx) => {
            const costNeeded = choice.nairaDelta && choice.nairaDelta < 0 ? -choice.nairaDelta : 0;
            const disabled = costNeeded > 0 && totalFunds < costNeeded;
            return (
              <button
                key={idx}
                type="button"
                disabled={disabled}
                onClick={() => onSelectChoice(choice)}
                className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${
                  idx === 0
                    ? 'border-amber-400/50 bg-amber-400/15 text-white hover:bg-amber-400 hover:text-slate-950 disabled:opacity-40'
                    : 'border-white/12 bg-slate-900/80 text-slate-200 hover:bg-slate-800 disabled:opacity-40'
                }`}
              >
                <div className="text-sm font-bold">{choice.label}</div>
                {disabled && (
                  <div className="mt-0.5 text-[11px] text-rose-400">
                    Insufficient funds (Need ₦{costNeeded.toLocaleString()})
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
