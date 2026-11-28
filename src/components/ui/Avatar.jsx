import { cn, initials, avatarColor } from '../../utils/helpers'

const sizes = {
  xs: 'h-6 w-6 text-[9px]',
  sm: 'h-8 w-8 text-[10.5px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-11 w-11 text-sm',
  xl: 'h-14 w-14 text-base',
  '2xl': 'h-20 w-20 text-xl',
}

export default function Avatar({ name = '', size = 'md', className, online = false, square = false }) {
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span
        className={cn(
          'inline-flex items-center justify-center font-semibold ring-1 ring-inset ring-black/[0.03]',
          square ? 'rounded-lg' : 'rounded-full',
          sizes[size],
          avatarColor(name),
        )}
        aria-hidden="true"
      >
        {initials(name)}
      </span>
      {online && (
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-success" />
      )}
    </span>
  )
}
