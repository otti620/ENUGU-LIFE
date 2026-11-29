import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, CheckCircle2, Clock, Play, Trophy, X, XCircle } from 'lucide-react';
import { MiniGameKind } from '../types/game';

interface CareerMiniGameModalProps {
  kind: MiniGameKind;
  jobTitle: string;
  onComplete: (kind: MiniGameKind, scoreMultiplier: number, won: boolean) => void;
  onCancel: () => void;
}

const BUKA_INGREDIENTS = [
  { id: 'okpa', label: 'Okpa Flour' },
  { id: 'palm', label: 'Red Palm Oil' },
  { id: 'utazi', label: 'Fresh Utazi' },
  { id: 'crayfish', label: 'Crayfish' },
  { id: 'pepper', label: 'Nsukka Pepper' },
];

const BUKA_ROUNDS = [
  ['okpa', 'palm', 'pepper', 'crayfish'],
  ['crayfish', 'utazi', 'palm', 'okpa'],
  ['pepper', 'okpa', 'utazi', 'crayfish'],
];

interface BugRound {
  title: string;
  lines: string[];
  bugIndex: number;
}

const TECH_BUG_ROUNDS: BugRound[] = [
  {
    title: '042 Wallet Transfer Check',
    lines: [
      'const canPay = balance >= amount;',
      'if (canPay) return balance + amount;',
      'return balance;',
    ],
    bugIndex: 1,
  },
  {
    title: 'Enugu Ride Fare Multiplier',
    lines: [
      'const baseFare = distanceKm * 180;',
      'const vipBonus = isVip ? baseFare * 1.25 : baseFare;',
      'const total = vipBonus * 0;',
    ],
    bugIndex: 2,
  },
  {
    title: 'Coal City API Auth Header',
    lines: [
      'const headers = { Authorization: "" };',
      'const res = await fetch("/api/042/payout", { headers });',
      'return res.json();',
    ],
    bugIndex: 0,
  },
];

interface LedgerRound {
  prompt: string;
  options: number[];
  answer: number;
}

const LEDGER_ROUNDS: LedgerRound[] = [
  {
    prompt: 'Client deposits ₦4,800 and withdraws ₦1,650 for Ogbete stock. Net balance change?',
    options: [3050, 3150, 3250],
    answer: 3150,
  },
  {
    prompt: 'Four Abakpa shop tenants each pay ₦1,250 daily rent. Total collection?',
    options: [4800, 5000, 5200],
    answer: 5000,
  },
  {
    prompt: 'GRA invoice is ₦9,000 with a 20% Contractor discount. Final total?',
    options: [7200, 7400, 7600],
    answer: 7200,
  },
];

interface DeskCard {
  visitor: string;
  request: string;
  targetDesk: 'permit' | 'grant' | 'vip';
}

const DESK_CARDS: DeskCard[] = [
  { visitor: 'Chinedu (Ogbete)', request: 'Needs Official 042 Transport Permit', targetDesk: 'permit' },
  { visitor: 'Adaeze (UNEC)', request: 'Applying for ₦2,000 Enterprise Grant', targetDesk: 'grant' },
  { visitor: 'Chief Nwosu', request: 'Checking into Hotel Presidential Penthouse', targetDesk: 'vip' },
  { visitor: 'Obinna (Abakpa)', request: 'Renewing Commercial Shuttle Permit', targetDesk: 'permit' },
];

export const CareerMiniGameModal: React.FC<CareerMiniGameModalProps> = ({
  kind,
  jobTitle,
  onComplete,
  onCancel,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(14);
  const [roundIdx, setRoundIdx] = useState(0);
  const [hits, setHits] = useState(0);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Chef sequence state
  const [chefSeq, setChefSeq] = useState<string[]>([]);

  // Animated gauge / keeper bar (0..100)
  const [barPos, setBarPos] = useState(50);
  const barDirRef = useRef(1);
  const barValRef = useRef(50);

  const totalRounds = useMemo(() => {
    if (kind === 'civil_servant' || kind === 'hotel_manager') return DESK_CARDS.length;
    return 3;
  }, [kind]);

  useEffect(() => {
    if (finished) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setFinished(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finished]);

  useEffect(() => {
    if (
      finished ||
      (kind !== 'courier' && kind !== 'driver' && kind !== 'stadium_penalty')
    ) {
      return;
    }
    let rafId = 0;
    let last = performance.now();
    const speed = kind === 'stadium_penalty' ? 125 : 108;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let next = barValRef.current + barDirRef.current * speed * dt;
      if (next >= 100) {
        next = 100;
        barDirRef.current = -1;
      } else if (next <= 0) {
        next = 0;
        barDirRef.current = 1;
      }
      barValRef.current = next;
      setBarPos(next);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finished, kind]);

  const advanceRound = (wasHit: boolean, note: string) => {
    const nextHits = hits + (wasHit ? 1 : 0);
    setHits(nextHits);
    setFeedback(note);
    setChefSeq([]);
    if (roundIdx + 1 >= totalRounds) {
      setFinished(true);
    } else {
      setRoundIdx((r) => r + 1);
    }
  };

  const handleChefPick = (ingredientId: string) => {
    if (finished) return;
    const target = BUKA_ROUNDS[roundIdx];
    const nextSeq = [...chefSeq, ingredientId];
    const stepIdx = nextSeq.length - 1;
    if (target[stepIdx] !== ingredientId) {
      advanceRound(false, 'Wrong spice order — plate sent back!');
      return;
    }
    if (nextSeq.length === target.length) {
      advanceRound(true, 'Hot Okpa & Buka order served perfectly!');
    } else {
      setChefSeq(nextSeq);
      setFeedback(null);
    }
  };

  const handleGaugeBrake = () => {
    if (finished) return;
    const pos = barValRef.current;
    const inZone = pos >= 36 && pos <= 64;
    advanceRound(
      inZone,
      inZone ? 'Clean stop right inside the delivery zone!' : 'Missed the stop marker!',
    );
  };

  const handlePenaltyKick = (lane: 'left' | 'center' | 'right') => {
    if (finished) return;
    const keeper = barValRef.current;
    const keeperZone = keeper < 34 ? 'left' : keeper > 66 ? 'right' : 'center';
    const scored = lane !== keeperZone;
    advanceRound(
      scored,
      scored
        ? `GOAL! Keeper dove ${keeperZone.toUpperCase()} while you buried it ${lane.toUpperCase()}!`
        : `Saved! Keeper guessed ${keeperZone.toUpperCase()}.`,
    );
  };

  const multiplier = useMemo(() => {
    const ratio = hits / Math.max(1, totalRounds);
    return Number((0.9 + ratio * 0.7).toFixed(2));
  }, [hits, totalRounds]);

  const won = hits >= Math.ceil(totalRounds / 2);

  const gameTitle =
    kind === 'stadium_penalty'
      ? 'Nnamdi Azikiwe Stadium · Rangers Penalty Shootout'
      : kind === 'chef'
      ? 'Mama Enugu Kitchen · Buka Order Rush'
      : kind === 'tech_dev'
      ? '042 Tech Hub · Hotfix Bug Hunt'
      : kind === 'courier' || kind === 'driver'
      ? 'Ogui Road Dispatch · Precision Braking'
      : kind === 'civil_servant' || kind === 'hotel_manager'
      ? `${jobTitle} · Express Guest & Permit Desk`
      : `${jobTitle} · Coal City Naira Ledger`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-amber-400/40 bg-[#0f141d] text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-slate-950/90 px-5 py-3.5">
          <div>
            <div className="text-[11px] font-bold text-amber-400">
              Interactive 042 Shift Challenge
            </div>
            <h3 className="font-display text-lg font-bold text-white">{gameTitle}</h3>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 font-mono-tabular text-xs font-bold text-sky-300">
              <Clock className="h-3.5 w-3.5" />
              <span>{secondsLeft}s</span>
            </div>
            <button
              type="button"
              onClick={onCancel}
              aria-label="Cancel challenge"
              className="rounded-lg border border-white/12 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between text-xs text-slate-400">
            <span>
              Round <strong className="text-white">{Math.min(roundIdx + 1, totalRounds)}</strong> of{' '}
              {totalRounds}
            </span>
            <span>
              Score:{' '}
              <strong className="font-mono-tabular text-emerald-400">
                {hits}/{totalRounds}
              </strong>
            </span>
          </div>

          {!finished ? (
            <div className="space-y-4">
              {kind === 'chef' && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-white/10 bg-slate-900/75 p-4">
                    <div className="text-xs font-semibold text-orange-300">
                      Tap ingredients in this exact order:
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {BUKA_ROUNDS[roundIdx].map((id, idx) => {
                        const spec = BUKA_INGREDIENTS.find((b) => b.id === id);
                        const done = idx < chefSeq.length;
                        return (
                          <span
                            key={`${id}-${idx}`}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                              done
                                ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                                : 'border-white/10 bg-slate-800 text-white'
                            }`}
                          >
                            {idx + 1}. {spec?.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {BUKA_INGREDIENTS.map((ing) => (
                      <button
                        key={ing.id}
                        type="button"
                        onClick={() => handleChefPick(ing.id)}
                        className="rounded-xl border border-amber-400/35 bg-slate-900 px-3 py-2.5 text-xs font-bold text-white hover:bg-amber-400 hover:text-slate-950 transition-colors"
                      >
                        {ing.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {kind === 'tech_dev' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-300">
                    Tap the buggy line in <strong className="text-sky-300">{TECH_BUG_ROUNDS[roundIdx].title}</strong>:
                  </div>
                  <div className="space-y-2">
                    {TECH_BUG_ROUNDS[roundIdx].lines.map((line, i) => (
                      <button
                        key={line}
                        type="button"
                        onClick={() => {
                          const ok = i === TECH_BUG_ROUNDS[roundIdx].bugIndex;
                          advanceRound(
                            ok,
                            ok ? 'Bug patched cleanly in production!' : 'Wrong line — QA flagged it.',
                          );
                        }}
                        className="block w-full rounded-xl border border-white/12 bg-slate-950 px-3.5 py-2.5 text-left font-mono text-xs text-sky-200 hover:border-amber-400 hover:bg-slate-900"
                      >
                        <span className="mr-2 text-slate-500">{i + 1}:</span>
                        {line}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(kind === 'banker' || kind === 'developer' || kind === 'citizen') && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-white/10 bg-slate-900/75 p-4 text-sm font-medium text-white">
                    {LEDGER_ROUNDS[roundIdx].prompt}
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {LEDGER_ROUNDS[roundIdx].options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          const ok = opt === LEDGER_ROUNDS[roundIdx].answer;
                          advanceRound(
                            ok,
                            ok ? 'Ledger balanced!' : 'Tally mismatch recorded.',
                          );
                        }}
                        className="rounded-xl border border-emerald-400/40 bg-slate-900 px-3 py-3 font-mono-tabular text-sm font-bold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition-colors"
                      >
                        ₦{opt.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(kind === 'courier' || kind === 'driver') && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-300">
                    Hit Brake while the marker is inside the emerald drop-off zone!
                  </p>
                  <div className="relative h-9 w-full overflow-hidden rounded-xl border border-white/15 bg-slate-950">
                    <div
                      className="absolute inset-y-0 bg-emerald-500/35 border-x border-emerald-400"
                      style={{ left: '36%', width: '28%' }}
                    />
                    <div
                      className="absolute inset-y-1 w-2 -translate-x-1/2 rounded-sm bg-amber-400 shadow"
                      style={{ left: `${barPos}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleGaugeBrake}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300"
                  >
                    <Play className="h-4 w-4" />
                    <span>Hit Brake Now!</span>
                  </button>
                </div>
              )}

              {(kind === 'civil_servant' || kind === 'hotel_manager') && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-white/10 bg-slate-900/75 p-4">
                    <div className="text-xs font-bold text-amber-400">
                      {DESK_CARDS[roundIdx].visitor}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {DESK_CARDS[roundIdx].request}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {[
                      { id: 'permit' as const, label: '042 Permit Desk' },
                      { id: 'grant' as const, label: 'State Grant Counter' },
                      { id: 'vip' as const, label: 'VIP Hotel Suite' },
                    ].map((desk) => (
                      <button
                        key={desk.id}
                        type="button"
                        onClick={() => {
                          const ok = desk.id === DESK_CARDS[roundIdx].targetDesk;
                          advanceRound(
                            ok,
                            ok ? 'Citizen routed quickly (+Smile)!' : 'Wrong counter assigned!',
                          );
                        }}
                        className="rounded-xl border border-sky-400/35 bg-slate-900 px-3 py-3 text-xs font-bold text-sky-200 hover:bg-sky-500 hover:text-slate-950 transition-colors"
                      >
                        {desk.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {kind === 'stadium_penalty' && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-300">
                    Aim your penalty kick away from the oscillating Enugu Rangers goalkeeper!
                  </p>
                  <div className="relative h-12 w-full overflow-hidden rounded-xl border border-emerald-500/40 bg-emerald-950/60">
                    <div className="absolute inset-y-0 left-0 w-1/3 border-r border-white/10 flex items-center justify-center text-[11px] font-semibold text-slate-400">
                      LEFT
                    </div>
                    <div className="absolute inset-y-0 left-1/3 w-1/3 border-r border-white/10 flex items-center justify-center text-[11px] font-semibold text-slate-400">
                      CENTER
                    </div>
                    <div className="absolute inset-y-0 right-0 w-1/3 flex items-center justify-center text-[11px] font-semibold text-slate-400">
                      RIGHT
                    </div>
                    <div
                      className="absolute top-1.5 bottom-1.5 w-8 -translate-x-1/2 rounded-lg border-2 border-white bg-amber-400 flex items-center justify-center text-[10px] font-extrabold text-slate-950 shadow-lg"
                      style={{ left: `${barPos}%` }}
                    >
                      GK
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(['left', 'center', 'right'] as const).map((lane) => (
                      <button
                        key={lane}
                        type="button"
                        onClick={() => handlePenaltyKick(lane)}
                        className="rounded-xl bg-emerald-500 px-3 py-3 text-xs font-bold uppercase text-slate-950 hover:bg-emerald-400"
                      >
                        Shoot {lane}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {feedback && (
                <div className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-xs text-amber-200">
                  {feedback}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4 text-center py-2">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 border border-white/10">
                {won ? (
                  <Trophy className="h-6 w-6 text-amber-400" />
                ) : hits > 0 ? (
                  <Award className="h-6 w-6 text-emerald-400" />
                ) : (
                  <XCircle className="h-6 w-6 text-rose-400" />
                )}
              </div>
              <div>
                <h4 className="font-display text-xl font-bold text-white">
                  {kind === 'stadium_penalty'
                    ? won
                      ? `Matchday Hero! (${hits}/${totalRounds} Goals)`
                      : `Shootout Complete (${hits}/${totalRounds} Goals)`
                    : won
                    ? `Outstanding Shift! (${multiplier}x Bonus)`
                    : `Shift Wrapped (${hits}/${totalRounds} Hits)`}
                </h4>
                <p className="mt-1 text-xs text-slate-400">
                  {feedback ?? 'Your Coal City payout and Fame are ready to collect.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onComplete(kind, multiplier, won)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Collect 042 Reward</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
