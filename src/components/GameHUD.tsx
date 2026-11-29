import React, { useState } from 'react';
import {
  Building2,
  Car,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Compass,
  DoorOpen,
  Droplets,
  Dumbbell,
  Fuel,
  Heart,
  LogOut,
  MessageCircle,
  Music,
  Shield,
  Smartphone,
  Sun,
  TrendingUp,
  UserCheck,
  Utensils,
  Volume2,
  VolumeX,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  CameraMode,
  ENUGU_CROSS_AVENUES,
  ENUGU_LANDMARKS,
  HudSnapshot,
  InteriorId,
  JOB_SPECS,
  PhoneAppId,
  TimeOfDay,
  VEHICLE_SPECS,
  WeatherMode,
} from '../types/game';
import { VirtualInputState } from '../game/LagosWorldScene';

interface GameHUDProps {
  hud: HudSnapshot;
  cameraMode: CameraMode;
  timeOfDay: TimeOfDay;
  weatherMode: WeatherMode;
  muted: boolean;
  musicEnabled: boolean;
  onCameraChange: (mode: CameraMode) => void;
  onTimeChange: (tod: TimeOfDay) => void;
  onWeatherChange: (weather: WeatherMode) => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onHonk: () => void;
  onToggleFoot: () => void;
  onToggleHustle: () => void;
  onClearGps: () => void;
  onOpenGarage: () => void;
  onOpenCityHub: (tab?: PhoneAppId) => void;
  onEnterVenue3D: (id: InteriorId) => void;
  onExitInterior: () => void;
  onTriggerInteriorAction: () => void;
  onTriggerStreetAction: () => void;
  onVirtualInput: (input: Partial<VirtualInputState>) => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  cameraMode,
  timeOfDay,
  weatherMode,
  muted,
  musicEnabled,
  onCameraChange,
  onTimeChange,
  onWeatherChange,
  onToggleMute,
  onToggleMusic,
  onHonk,
  onToggleFoot,
  onToggleHustle,
  onClearGps,
  onOpenGarage,
  onOpenCityHub,
  onEnterVenue3D,
  onExitInterior,
  onTriggerInteriorAction,
  onTriggerStreetAction,
  onVirtualInput,
}) => {
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [touchPadOpen, setTouchPadOpen] = useState(false);

  const spec = VEHICLE_SPECS[hud.activeVehicle];
  const jobSpec = JOB_SPECS[hud.activeJob];
  const missionTarget =
    hud.mission?.stage === 'to_pickup' ? hud.mission.pickup : hud.mission?.dropoff;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-5">
      {/* Top Status Bar — Citizen Needs, Wallet & GPS / Live Chatter */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Top-Left Citizen Needs + 2D Enugu Road Network Radar */}
        <div className="pointer-events-auto flex flex-col gap-2 rounded-xl border border-white/12 bg-[#0d1118]/92 px-4 py-3 shadow-lg">
          <div className="flex flex-wrap items-center gap-2.5 text-sm">
            <span className="font-display text-base font-bold tracking-tight text-amber-400 whitespace-nowrap shrink-0">
              Enugu State Live
            </span>
            <span className="text-slate-500" aria-hidden="true">/</span>
            <span className="font-mono-tabular text-xs font-bold text-slate-200 whitespace-nowrap shrink-0">
              Day {hud.clock.dayNumber} · {hud.clock.dayName}{' '}
              {String(hud.clock.hour).padStart(2, '0')}:{String(hud.clock.minute).padStart(2, '0')}
            </span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span
              className={`text-[11px] font-bold whitespace-nowrap shrink-0 ${
                hud.clock.hasSolar
                  ? 'text-emerald-400'
                  : hud.clock.eedcGridOn
                  ? 'text-emerald-300'
                  : hud.clock.generatorOn
                  ? 'text-amber-300'
                  : 'text-rose-400'
              }`}
            >
              {hud.clock.hasSolar
                ? 'SOLAR 24/7'
                : hud.clock.eedcGridOn
                ? 'EEDC ON'
                : hud.clock.generatorOn
                ? `GEN ON (${hud.clock.generatorFuel}%)`
                : 'NO LIGHT'}
            </span>
            <span className="text-slate-500" aria-hidden="true">/</span>
            <span className="font-mono-tabular text-base font-bold text-emerald-400 whitespace-nowrap shrink-0">
              ₦{hud.naira.toLocaleString()}
            </span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="font-mono-tabular text-xs font-semibold text-sky-400 whitespace-nowrap shrink-0">
              Bank ₦{hud.bankBalance.toLocaleString()}
            </span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="text-xs font-medium text-slate-300 whitespace-nowrap shrink-0">
              {hud.rankTitle}
            </span>
          </div>

          {/* Citizen Life-Sim Needs Row */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <div className="flex items-center gap-1.5 whitespace-nowrap shrink-0" title="Hunger">
              <Utensils className="h-3.5 w-3.5 text-orange-400" />
              <div className="h-1.5 w-10 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all duration-200 ${
                    hud.hunger > 25 ? 'bg-orange-400' : 'bg-rose-500'
                  }`}
                  style={{ width: `${hud.hunger}%` }}
                />
              </div>
              <span className="font-mono-tabular text-[11px] text-slate-300">{hud.hunger}%</span>
            </div>

            <div className="flex items-center gap-1.5 whitespace-nowrap shrink-0" title="Energy">
              <Zap className="h-3.5 w-3.5 text-emerald-400" />
              <div className="h-1.5 w-10 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all duration-200 ${
                    hud.energy > 25 ? 'bg-emerald-400' : 'bg-rose-500'
                  }`}
                  style={{ width: `${hud.energy}%` }}
                />
              </div>
              <span className="font-mono-tabular text-[11px] text-slate-300">{hud.energy}%</span>
            </div>

            <div className="flex items-center gap-1.5 whitespace-nowrap shrink-0" title="Hygiene">
              <Droplets className="h-3.5 w-3.5 text-sky-400" />
              <div className="h-1.5 w-10 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all duration-200 ${
                    hud.hygiene > 25 ? 'bg-sky-400' : 'bg-rose-500'
                  }`}
                  style={{ width: `${hud.hygiene}%` }}
                />
              </div>
              <span className="font-mono-tabular text-[11px] text-slate-300">{hud.hygiene}%</span>
            </div>

            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="flex items-center gap-1 font-mono-tabular text-[11px] text-rose-300 whitespace-nowrap shrink-0" title="Health">
              <Heart className="h-3 w-3 text-rose-400" />
              {hud.health}%
            </span>
            <span className="flex items-center gap-1 font-mono-tabular text-[11px] text-teal-300 whitespace-nowrap shrink-0" title="Fitness">
              <Dumbbell className="h-3 w-3 text-teal-400" />
              {hud.fitness}%
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[11px] text-amber-300 whitespace-nowrap shrink-0">
              Mood {hud.mood}%
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[11px] text-purple-300 whitespace-nowrap shrink-0" title="Bladder">
              Bladder {hud.bladder}%
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[11px] text-pink-300 whitespace-nowrap shrink-0" title="Social">
              Social {hud.social}%
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[11px] text-amber-400 whitespace-nowrap shrink-0">
              Fame {hud.fame}
            </span>
          </div>

          {/* Vehicle Telemetry + Career Row */}
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-400">
            <span className="text-slate-200 font-medium">{jobSpec.title}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-slate-300">
              {hud.isOnFoot ? (hud.insideVenue ? 'Inside 3D' : 'On Foot') : `${hud.speedKmh} km/h`}
            </span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1 font-mono-tabular text-slate-300" title="Vehicle Hull">
              <Shield className="h-3 w-3 text-sky-400" />
              {hud.hull}%
            </span>
            <span className="flex items-center gap-1 font-mono-tabular text-slate-300" title="Fuel">
              <Fuel className="h-3 w-3 text-amber-400" />
              {hud.fuel}%
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-slate-300">
              House Lv {hud.houseStage}/3 · Served {hud.customersServed}
            </span>
          </div>

          {/* 2D Interconnected Enugu Road Network Radar */}
          <div className="relative mt-0.5 h-10 w-full overflow-hidden rounded-md border border-white/10 bg-slate-900/90">
            <div className="absolute inset-x-2 top-[18%] h-px bg-slate-700" />
            <div className="absolute inset-x-2 top-1/2 h-[2px] -translate-y-1/2 bg-slate-600" />
            <div className="absolute inset-x-2 top-[82%] h-px bg-slate-700" />
            {ENUGU_CROSS_AVENUES.map((ax) => {
              const leftPct = ((ax / 220 + 1) / 2) * 90 + 5;
              return (
                <div
                  key={ax}
                  className="absolute top-[18%] bottom-[18%] w-px bg-slate-700"
                  style={{ left: `${leftPct}%` }}
                />
              );
            })}
            {ENUGU_LANDMARKS.map((lm) => {
              const leftPct = ((lm.x / 220 + 1) / 2) * 90 + 5;
              const topPct = ((lm.z / 60 + 1) / 2) * 64 + 18;
              return (
                <span
                  key={lm.id}
                  title={lm.name}
                  className="absolute h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-400"
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                />
              );
            })}
            {hud.targetRadar && (
              <span
                className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-emerald-400"
                style={{
                  left: `${((hud.targetRadar.x + 1) / 2) * 90 + 5}%`,
                  top: `${((hud.targetRadar.z + 1) / 2) * 64 + 18}%`,
                }}
              />
            )}
            <span
              className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-slate-950 bg-amber-400"
              style={{
                left: `${((hud.playerRadar.x + 1) / 2) * 90 + 5}%`,
                top: `${((hud.playerRadar.z + 1) / 2) * 64 + 18}%`,
              }}
            />
          </div>
        </div>

        {/* Top-Center: Optional Ride Hustle OR GPS Route OR 042 Live Street Radio */}
        {hud.hustleActive && hud.mission && missionTarget ? (
          <div className="pointer-events-auto mx-auto flex max-w-md flex-col gap-1.5 rounded-xl border border-white/12 bg-[#0d1118]/92 px-4 py-2.5 shadow-lg">
            <div className="flex items-center gap-3.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800/90 text-amber-400"
                title="Target Compass"
              >
                <Compass
                  className="h-4 w-4 transition-transform duration-100"
                  style={{ transform: `rotate(${hud.directionAngleRad}rad)` }}
                />
              </div>

              <div className="flex flex-col">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span
                    className={
                      hud.mission.stage === 'to_pickup'
                        ? 'font-semibold text-amber-400'
                        : 'font-semibold text-emerald-400'
                    }
                  >
                    {hud.mission.stage === 'to_pickup'
                      ? 'Pick up passenger'
                      : 'Drop off passenger'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="max-w-[160px] truncate text-slate-300">
                    {hud.mission.passengerName}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white">
                  <span className="whitespace-nowrap">{missionTarget.name}</span>
                  <span className="text-slate-500" aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-amber-300">
                    {hud.mission.distanceMeters}m
                  </span>
                  <span className="text-slate-500" aria-hidden="true">·</span>
                  <span
                    className={`font-mono-tabular ${
                      hud.mission.timeRemaining <= 10 ? 'text-rose-400' : 'text-slate-200'
                    }`}
                  >
                    {Math.max(0, Math.ceil(hud.mission.timeRemaining))}s
                  </span>
                  <span className="text-slate-500" aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-emerald-400">
                    +₦{hud.mission.baseFare.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-1.5 text-xs text-slate-300 truncate">
              {hud.liveChatter}
            </div>
          </div>
        ) : hud.gpsTarget ? (
          <div className="pointer-events-auto mx-auto flex max-w-md flex-col gap-1.5 rounded-xl border border-sky-400/35 bg-[#0d1118]/92 px-4 py-2.5 shadow-lg">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-sky-400">
                  <Compass
                    className="h-4 w-4 transition-transform duration-100"
                    style={{ transform: `rotate(${hud.directionAngleRad}rad)` }}
                  />
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-sky-400">042 GPS Route</div>
                  <div className="text-sm font-bold text-white">{hud.gpsTarget.label}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClearGps}
                aria-label="Clear GPS target"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="border-t border-white/10 pt-1 text-xs text-slate-300 truncate">
              {hud.liveChatter}
            </div>
          </div>
        ) : (
          <div className="pointer-events-auto mx-auto max-w-md rounded-xl border border-white/12 bg-[#0d1118]/90 px-4 py-2 text-xs text-slate-200 shadow-lg truncate">
            {hud.liveChatter}
          </div>
        )}
      </div>

      {/* Center Non-Blocking Prompts & Venue Triggers */}
      <div className="pointer-events-none flex flex-col items-center gap-2 mb-16">
        {hud.nearCheckpointWarning && (
          <div className="rounded-lg border border-amber-400/50 bg-[#0d1118]/92 px-4 py-1.5 text-xs font-semibold text-amber-300 shadow-lg">
            FRSC Speed Checkpoint Ahead — Keep speed under 65 km/h
          </div>
        )}
        {hud.bankAlert && (
          <div className="rounded-lg border border-sky-400/50 bg-[#0d1118]/95 px-4 py-2 text-xs font-semibold text-sky-300 shadow-lg">
            Coal City Bank Alert: {hud.bankAlert}
          </div>
        )}
        {hud.toastMessage && (
          <div
            className={`rounded-lg border px-4 py-2 text-sm font-medium shadow-lg ${
              hud.toastTone === 'emerald'
                ? 'border-emerald-500/40 bg-[#0d1118]/92 text-emerald-300'
                : hud.toastTone === 'rose'
                ? 'border-rose-500/40 bg-[#0d1118]/92 text-rose-300'
                : 'border-amber-400/40 bg-[#0d1118]/92 text-amber-300'
            }`}
          >
            {hud.toastMessage}
          </div>
        )}
        {hud.insideVenue !== null && (
          hud.interiorPrompt ? (
            <button
              type="button"
              onClick={onTriggerInteriorAction}
              className="pointer-events-auto flex items-center gap-2 rounded-xl border border-emerald-400/60 bg-[#0d1118]/95 px-4 py-2 text-xs font-bold text-emerald-300 shadow-xl hover:bg-emerald-400 hover:text-slate-950 transition-colors"
            >
              <UserCheck className="h-4 w-4" />
              <span>[E] {hud.interiorPrompt.label}</span>
            </button>
          ) : (
            <div className="rounded-lg border border-white/15 bg-[#0d1118]/92 px-3.5 py-1.5 text-xs font-medium text-slate-200">
              Walk with WASD · Sit at dining tables or step onto a glowing ring &amp; press E
            </div>
          )
        )}
        {hud.insideVenue === null && hud.nearbyVenue && (
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
            {hud.nearbyVenue.interiorId ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    hud.nearbyVenue?.interiorId && onEnterVenue3D(hud.nearbyVenue.interiorId)
                  }
                  className="flex items-center gap-2 rounded-xl border border-emerald-400/60 bg-[#0d1118]/95 px-4 py-2 text-xs font-bold text-emerald-300 shadow-xl hover:bg-emerald-400 hover:text-slate-950 transition-colors"
                >
                  <DoorOpen className="h-4 w-4" />
                  <span>
                    [E] {hud.nearbyVenue.actionLabel} (3D) — {hud.nearbyVenue.name}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCityHub(hud.nearbyVenue?.id)}
                  className="rounded-xl border border-amber-400/50 bg-[#0d1118]/95 px-3 py-2 text-xs font-bold text-amber-300 shadow-xl hover:bg-amber-400 hover:text-slate-950 transition-colors"
                >
                  Open Menu
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onOpenCityHub(hud.nearbyVenue?.id)}
                className="flex items-center gap-2 rounded-xl border border-amber-400/60 bg-[#0d1118]/95 px-4 py-2 text-xs font-bold text-amber-300 shadow-xl hover:bg-amber-400 hover:text-slate-950 transition-colors"
              >
                <Building2 className="h-4 w-4" />
                <span>
                  [E] {hud.nearbyVenue.actionLabel} — {hud.nearbyVenue.name}
                </span>
              </button>
            )}
          </div>
        )}
        {hud.insideVenue === null && !hud.nearbyVenue && hud.streetPrompt && (
          <button
            type="button"
            onClick={onTriggerStreetAction}
            className="pointer-events-auto flex items-center gap-2 rounded-xl border border-amber-400/60 bg-[#0d1118]/95 px-4 py-2 text-xs font-bold text-amber-300 shadow-xl hover:bg-amber-400 hover:text-slate-950 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>[E] {hud.streetPrompt.label}</span>
          </button>
        )}
        {hud.nearVehiclePrompt && (
          <div className="rounded-lg border border-white/15 bg-[#0d1118]/92 px-3 py-1.5 text-xs font-medium text-slate-200">
            Press F or tap Enter Ride to drive your {spec.name}
          </div>
        )}
      </div>

      {/* Optional On-Screen Touch Controls */}
      {touchPadOpen && (
        <div className="pointer-events-auto mb-16 flex items-end justify-between px-2">
          <div className="flex gap-2">
            <button
              type="button"
              onPointerDown={() => onVirtualInput({ steer: 1 })}
              onPointerUp={() => onVirtualInput({ steer: 0 })}
              onPointerLeave={() => onVirtualInput({ steer: 0 })}
              className="flex h-12 w-14 items-center justify-center rounded-lg border border-white/15 bg-[#0d1118]/92 text-sm font-semibold text-white active:bg-amber-400 active:text-slate-950"
            >
              Left
            </button>
            <button
              type="button"
              onPointerDown={() => onVirtualInput({ steer: -1 })}
              onPointerUp={() => onVirtualInput({ steer: 0 })}
              onPointerLeave={() => onVirtualInput({ steer: 0 })}
              className="flex h-12 w-14 items-center justify-center rounded-lg border border-white/15 bg-[#0d1118]/92 text-sm font-semibold text-white active:bg-amber-400 active:text-slate-950"
            >
              Right
            </button>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onPointerDown={() => onVirtualInput({ throttle: -1 })}
              onPointerUp={() => onVirtualInput({ throttle: 0 })}
              onPointerLeave={() => onVirtualInput({ throttle: 0 })}
              className="flex h-12 w-16 items-center justify-center rounded-lg border border-rose-500/40 bg-[#0d1118]/92 text-sm font-semibold text-rose-300 active:bg-rose-500 active:text-white"
            >
              Back
            </button>
            <button
              type="button"
              onPointerDown={() => onVirtualInput({ throttle: 1, boost: false })}
              onPointerUp={() => onVirtualInput({ throttle: 0 })}
              onPointerLeave={() => onVirtualInput({ throttle: 0 })}
              className="flex h-12 w-20 items-center justify-center rounded-lg border border-emerald-500/40 bg-[#0d1118]/92 text-sm font-semibold text-emerald-300 active:bg-emerald-500 active:text-slate-950"
            >
              Move
            </button>
          </div>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      <div
        className={`pointer-events-auto fixed bottom-5 left-1/2 z-20 -translate-x-1/2 transition-transform duration-300 ease-out ${
          dockCollapsed ? 'translate-y-[calc(100%-12px)]' : 'translate-y-0'
        }`}
        style={{ maxWidth: 'min(1120px, 95vw)' }}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/12 bg-[#0d1118]/92 px-3 py-1 text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap shrink-0"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Show Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-white/12 bg-[#0d1118]/92 px-3 py-2.5 shadow-2xl">
          <button
            type="button"
            onClick={() => onOpenCityHub(hud.insideVenue ?? hud.nearbyVenue?.id ?? 'home')}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>{hud.insideVenue ? 'Venue Menu' : '042 Phone [P]'}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCityHub('invest')}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0"
          >
            <TrendingUp className="h-3.5 w-3.5" />
            <span>042 Invest</span>
          </button>

          {hud.insideVenue === null && (
            <button
              type="button"
              onClick={() => onEnterVenue3D('restaurant')}
              className="flex items-center gap-1.5 rounded-lg border border-orange-400/40 bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-orange-300 hover:bg-orange-500/25 transition-colors whitespace-nowrap shrink-0"
            >
              <Utensils className="h-3.5 w-3.5" />
              <span>Restaurant 3D</span>
            </button>
          )}

          {hud.insideVenue === null && (
            <button
              type="button"
              onClick={onToggleHustle}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                hud.hustleActive
                  ? 'border-amber-400/60 bg-amber-400/20 text-amber-300'
                  : 'border-white/12 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Car className="h-3.5 w-3.5" />
              <span>{hud.hustleActive ? 'Ride Hustle: ON' : 'Ride Hustle: OFF'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenGarage}
            className="flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            <Wrench className="h-3.5 w-3.5" />
            <span>Dealership ({spec.name})</span>
          </button>

          {hud.insideVenue !== null ? (
            <button
              type="button"
              onClick={onExitInterior}
              className="flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/25 transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Exit to Street [F]</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onHonk}
                className="rounded-lg border border-white/12 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                Honk [Space]
              </button>

              <button
                type="button"
                onClick={onToggleFoot}
                className="rounded-lg border border-white/12 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                {hud.isOnFoot ? 'Enter Car [F]' : 'Step Out [F]'}
              </button>
            </>
          )}

          <span className="hidden h-5 w-px bg-white/10 sm:inline-block" aria-hidden="true" />

          {/* Camera Mode */}
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900/90 p-0.5">
            {(['chase', 'hood', 'aerial'] as CameraMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onCameraChange(mode)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                  cameraMode === mode
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Time of Day */}
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900/90 p-0.5">
            {(['morning', 'golden', 'night'] as TimeOfDay[]).map((tod) => (
              <button
                key={tod}
                type="button"
                onClick={() => onTimeChange(tod)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                  timeOfDay === tod
                    ? 'bg-amber-400/20 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tod}
              </button>
            ))}
          </div>

          {/* Weather Toggle */}
          <button
            type="button"
            onClick={() => onWeatherChange(weatherMode === 'clear' ? 'rain' : 'clear')}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              weatherMode === 'rain'
                ? 'border-sky-400/40 bg-sky-500/15 text-sky-300'
                : 'border-white/12 bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {weatherMode === 'rain' ? (
              <CloudRain className="h-3.5 w-3.5" />
            ) : (
              <Sun className="h-3.5 w-3.5" />
            )}
            <span>{weatherMode === 'rain' ? 'Rain' : 'Clear'}</span>
          </button>

          <span className="hidden h-5 w-px bg-white/10 sm:inline-block" aria-hidden="true" />

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="flex items-center gap-1 rounded-lg border border-white/12 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5 text-rose-400" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
            )}
            <span>{muted ? 'Muted' : 'Sound'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              musicEnabled
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-white/12 bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Music className="h-3.5 w-3.5" />
            <span>Beat</span>
          </button>

          <button
            type="button"
            onClick={() => setTouchPadOpen((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              touchPadOpen
                ? 'border-amber-400/40 bg-amber-400/15 text-amber-300'
                : 'border-white/12 bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Touch Pad
          </button>
        </div>
      </div>
    </div>
  );
};
