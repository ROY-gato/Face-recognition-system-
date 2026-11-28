import { useEffect, useRef, useState } from 'react'
import { cn } from '../../utils/helpers'

export default function Dropdown({ trigger, children, align = 'right', width = 'w-56', className }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className={cn('relative', className)}>
      {trigger(() => setOpen((value) => !value), open)}
      {open && (
        <div
          onClick={(event) => {
            if (event.target.closest('[data-dropdown-item]')) setOpen(false)
          }}
          className={cn(
            'absolute z-50 mt-2 animate-scale-in overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-pop',
            align === 'right' ? 'right-0' : 'left-0',
            width,
          )}
        >
          {children}
        </div>
      )}
    </div>
  )
}

export function DropdownItem({ icon: Icon, children, danger = false, active = false, onClick, ...props }) {
  return (
    <button
      type="button"
      data-dropdown-item
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition',
        danger
          ? 'text-danger hover:bg-red-50'
          : active
            ? 'bg-primary-50 text-primary-700'
            : 'text-slate-600 hover:bg-slate-50 hover:text-ink',
      )}
      {...props}
    >
      {Icon && <Icon size={15} strokeWidth={2} />}
      <span className="flex-1">{children}</span>
      {active && <span className="h-1.5 w-1.5 rounded-full bg-primary-500" />}
    </button>
  )
}

export function DropdownLabel({ children }) {
  return <p className="px-2.5 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{children}</p>
}

export function DropdownDivider() {
  return <div className="my-1 h-px bg-slate-100" />
}
