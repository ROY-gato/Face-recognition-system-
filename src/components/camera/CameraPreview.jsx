import { Camera, CameraOff, ScanFace } from 'lucide-react'
import { cn } from '../../utils/helpers'

function Silhouette() {
  return (
    <svg
      viewBox="0 0 400 300"
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="personGlow" cx="50%" cy="38%" r="55%">
          <stop offset="0%" stopColor="#475569" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#1E293B" stopOpacity="0.2" />
        </radialGradient>
        <linearGradient id="bodyFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="150" rx="150" ry="150" fill="url(#personGlow)" />
      <ellipse cx="200" cy="118" rx="49" ry="60" fill="#3B4A61" />
      <path d="M118 300c2-72 34-108 82-108s80 36 82 108z" fill="url(#bodyFade)" />
      <ellipse cx="200" cy="112" rx="34" ry="44" fill="#465870" opacity="0.55" />
    </svg>
  )
}

export default function CameraPreview({
  active,
  onActivate,
  onDeactivate,
  onActivateDisabled = false,
  statusLabel,
  scanning = false,
  qualityLabel,
  instruction,
  recognized = null,
  className,
  children,
}) {
  return (
    <div
      className={cn(
        'relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-800 bg-[#0A1120] sm:aspect-[16/9]',
        className,
      )}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 32%, #1E293B 0%, #111C30 48%, #070D19 100%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.13]"
        style={{
          backgroundImage:
            'linear-gradient(#94A3B8 1px, transparent 1px), linear-gradient(90deg, #94A3B8 1px, transparent 1px)',
          backgroundSize: '52px 52px',
        }}
      />

      {active && (
        <>
          <Silhouette />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,transparent_25%,rgba(2,6,23,0.55)_100%)]" />
        </>
      )}

      {/* top status bar */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3 sm:p-4">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-black/35 px-2 py-1 text-[10px] font-medium text-slate-200 backdrop-blur-sm">
          <span className={cn('h-1.5 w-1.5 rounded-full', active ? 'animate-pulse bg-red-500' : 'bg-slate-500')} />
          {statusLabel || (active ? 'Camera live' : 'Camera off')}
        </span>
        <div className="flex items-center gap-1.5">
          {qualityLabel && (
            <span className="rounded-md border border-white/10 bg-black/35 px-2 py-1 text-[10px] font-medium text-slate-300 backdrop-blur-sm">
              {qualityLabel}
            </span>
          )}
          <span className="hidden rounded-md border border-white/10 bg-black/35 px-2 py-1 text-[10px] font-medium text-slate-300 backdrop-blur-sm sm:inline">
            1080p · 30fps
          </span>
        </div>
      </div>

      {active ? (
        <>
          {/* framing corners */}
          <span className="pointer-events-none absolute left-[24%] top-[17%] z-10 h-7 w-7 rounded-tl-lg border-l-2 border-t-2 border-primary-400/70" />
          <span className="pointer-events-none absolute right-[24%] top-[17%] z-10 h-7 w-7 rounded-tr-lg border-r-2 border-t-2 border-primary-400/70" />
          <span className="pointer-events-none absolute bottom-[22%] left-[24%] z-10 h-7 w-7 rounded-bl-lg border-b-2 border-l-2 border-primary-400/70" />
          <span className="pointer-events-none absolute bottom-[22%] right-[24%] z-10 h-7 w-7 rounded-br-lg border-b-2 border-r-2 border-primary-400/70" />

          {scanning && (
            <div className="pointer-events-none absolute inset-x-[25%] z-10 h-px animate-scan-line bg-primary-400/80 shadow-[0_0_14px_3px_rgba(96,165,250,0.45)]" />
          )}

          {recognized && (
            <div
              className="absolute z-20 rounded-md border-2 border-success/90"
              style={{ left: '34%', top: '19%', width: '32%', height: '52%' }}
            >
              <span className="absolute -top-6 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded bg-success px-1.5 py-0.5 text-[10px] font-semibold text-white">
                <ScanFace size={10} />
                {recognized.name} · {recognized.confidence}%
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#020617]/80 via-[#020617]/30 to-transparent px-4 pb-3.5 pt-10">
            <p className="text-center text-[11px] font-medium text-slate-200">
              {instruction || 'Position your face within the frame and look straight ahead'}
            </p>
          </div>
          {children}
        </>
      ) : (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-slate-300 backdrop-blur-sm">
            <CameraOff size={24} strokeWidth={1.7} />
          </span>
          <h3 className="mt-3.5 text-[14px] font-semibold text-white">Camera is off</h3>
          <p className="mt-1 max-w-xs text-[11.5px] leading-relaxed text-slate-400">
            Activate the camera to start the preview. No video leaves this device in the prototype.
          </p>
          <button
            type="button"
            onClick={onActivate}
            disabled={onActivateDisabled}
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-primary-600 px-3.5 text-[12.5px] font-medium text-white shadow-sm transition hover:bg-primary-700 disabled:pointer-events-none disabled:opacity-40"
          >
            <Camera size={15} />
            Activate camera
          </button>
        </div>
      )}

      <span className="pointer-events-none absolute bottom-2.5 right-3 z-20 text-[9px] font-medium uppercase tracking-[0.14em] text-slate-500">
        {active ? 'Live preview · demo' : 'Preview standby'}
      </span>
    </div>
  )
}
