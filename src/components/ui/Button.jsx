import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/helpers'

const variants = {
  primary:
    'bg-primary-600 text-white shadow-sm hover:bg-primary-700 active:bg-primary-800 focus-visible:ring-primary-500/30',
  secondary:
    'border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50 hover:text-ink focus-visible:ring-slate-400/20',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-ink focus-visible:ring-slate-400/20',
  danger: 'bg-danger text-white shadow-sm hover:bg-red-700 focus-visible:ring-danger/30',
  'danger-ghost': 'text-danger hover:bg-red-50 focus-visible:ring-danger/20',
  success: 'bg-success text-white shadow-sm hover:bg-green-700 focus-visible:ring-success/30',
  navy: 'bg-navy text-white shadow-sm hover:bg-navy-light focus-visible:ring-navy/30',
  outline:
    'border border-primary-200 bg-primary-50/60 text-primary-700 hover:border-primary-300 hover:bg-primary-50 focus-visible:ring-primary-500/20',
}

const sizes = {
  sm: 'h-9 gap-1.5 px-3 text-[12.5px]',
  md: 'h-10 gap-2 px-4 text-[13.5px]',
  lg: 'h-11 gap-2 px-5 text-sm',
  icon: 'h-9 w-9 p-0',
  'icon-sm': 'h-8 w-8 p-0',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  disabled,
  className,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex select-none items-center justify-center rounded-lg font-medium transition duration-150 focus-visible:outline-none focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 size={15} className="animate-spin" />
      ) : (
        Icon && <Icon size={size === 'sm' ? 14 : 16} strokeWidth={2} />
      )}
      {children}
      {IconRight && <IconRight size={15} strokeWidth={2} />}
    </button>
  )
}
