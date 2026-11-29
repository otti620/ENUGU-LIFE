import React from 'react';
import { X } from 'lucide-react';
import {
  CareerData,
  UpgradeLevels,
  VEHICLE_SPECS,
  VehicleId,
} from '../types/game';

interface GarageModalProps {
  career: CareerData;
  hull: number;
  fuel: number;
  onClose: () => void;
  onSelectOrBuyVehicle: (id: VehicleId) => void;
  onBuyUpgrade: (key: keyof UpgradeLevels) => void;
  onRepairHull: () => void;
  onRefuel: () => void;
}

const UPGRADE_INFO: {
  key: keyof UpgradeLevels;
  label: string;
  desc: string;
  costs: number[];
}[] = [
  {
    key: 'engine',
    label: 'Turbo Engine',
    desc: 'Increases top speed and hill-climb acceleration across Enugu.',
    costs: [1800, 3600, 6500],
  },
  {
    key: 'suspension',
    label: 'Heavy Suspension',
    desc: 'Reduces pothole and traffic collision hull damage.',
    costs: [1500, 3200, 5800],
  },
  {
    key: 'tank',
    label: 'Reserve Fuel Tank',
    desc: 'Cuts fuel consumption on long Abakpa to Polo Park runs.',
    costs: [1400, 2800, 5000],
  },
];

export const GarageModal: React.FC<GarageModalProps> = ({
  career,
  hull,
  fuel,
  onClose,
  onSelectOrBuyVehicle,
  onBuyUpgrade,
  onRepairHull,
  onRefuel,
}) => {
  const vehicles = Object.values(VEHICLE_SPECS);
  const totalFunds = career.naira + career.bankBalance;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border border-white/12 bg-[#0f141d] p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              042 Enugu Garage & Fleet
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">
              Cash:{' '}
              <span className="font-mono-tabular font-bold text-emerald-400">
                ₦{career.naira.toLocaleString()}
              </span>
              <span className="mx-2 text-slate-600">·</span>
              Bank:{' '}
              <span className="font-mono-tabular font-bold text-sky-400">
                ₦{career.bankBalance.toLocaleString()}
              </span>
              <span className="mx-2 text-slate-600">·</span>
              <span>Trips: {career.completedTrips}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close garage"
            className="rounded-lg border border-white/12 bg-slate-800/80 p-2 text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3">
          <div className="text-sm text-slate-300">
            Current Ride Status: Hull{' '}
            <span className="font-mono-tabular font-semibold text-sky-400">{hull}%</span>
            <span className="mx-2 text-slate-600">·</span>
            Fuel <span className="font-mono-tabular font-semibold text-amber-400">{fuel}%</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={hull >= 100 || totalFunds < 300}
              onClick={onRepairHull}
              className="rounded-lg border border-sky-400/30 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/25 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              Coal Camp Mechanic Repair (₦300)
            </button>
            <button
              type="button"
              disabled={fuel >= 100 || totalFunds < 250}
              onClick={onRefuel}
              className="rounded-lg border border-amber-400/30 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              Fill Tank (₦250)
            </button>
          </div>
        </div>

        <h3 className="mt-6 text-sm font-semibold text-slate-300">Coal City Vehicles</h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {vehicles.map((v) => {
            const unlocked = career.unlockedVehicles.includes(v.id);
            const equipped = career.activeVehicle === v.id;
            const canAfford = totalFunds >= v.price;

            return (
              <div
                key={v.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                  equipped
                    ? 'border-amber-400/60 bg-amber-400/8'
                    : 'border-white/10 bg-slate-900/60'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-display text-lg font-bold text-white">
                      {v.name}
                    </h4>
                    <span className="font-mono-tabular text-xs font-semibold text-emerald-400">
                      {v.fareBonus.toFixed(2)}x Fare
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400">
                    {v.subtitle} · Top Speed {Math.round(v.maxSpeed * 3.1)} km/h
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {v.description}
                  </p>
                </div>

                <div className="mt-4">
                  {equipped ? (
                    <button
                      type="button"
                      disabled
                      className="w-full rounded-lg bg-amber-400/20 px-3 py-2 text-xs font-bold text-amber-300"
                    >
                      Currently Equipped
                    </button>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelectOrBuyVehicle(v.id)}
                      className="w-full rounded-lg bg-slate-700 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-600"
                    >
                      Drive This Ride
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onSelectOrBuyVehicle(v.id)}
                      className="w-full rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      Buy for ₦{v.price.toLocaleString()}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <h3 className="mt-6 text-sm font-semibold text-slate-300">Upgrades</h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {UPGRADE_INFO.map((u) => {
            const level = career.upgrades[u.key];
            const maxed = level >= 3;
            const cost = maxed ? 0 : u.costs[level];
            const canAfford = totalFunds >= cost;

            return (
              <div
                key={u.key}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/60 p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white">{u.label}</h4>
                    <span className="font-mono-tabular text-xs text-amber-400">
                      Lv {level}/3
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {u.desc}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={maxed || !canAfford}
                  onClick={() => onBuyUpgrade(u.key)}
                  className="mt-4 w-full rounded-lg border border-white/12 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-40"
                >
                  {maxed ? 'Max Level' : `Upgrade · ₦${cost.toLocaleString()}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
