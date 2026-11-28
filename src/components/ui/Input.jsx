import { useId } from 'react'
import { cn } from '../../utils/helpers'

export function Input({ label, error, hint, icon: Icon, className, id, required, ...props }) {
  const generatedId = useId()
  const inputId = id || generatedId
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={inputId} className="label">
          {label}
          {required && <span className="ml-0.5 text-danger">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
            <Icon size={16} />
          </span>
        )}
        <input
          id={inputId}
          className={cn('input', Icon && 'pl-9', error && 'input-error')}
          aria-invalid={Boolean(error)}
          {...props}
        />
      </div>
      {error ? (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
      )}
    </div>
  )
}

export function Select({ label, error, hint, className, id, required, children, ...props }) {
  const generatedId = useId()
  const selectId = id || generatedId
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={selectId} className="label">
          {label}
          {required && <span className="ml-0.5 text-danger">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={cn('select', error && 'input-error')}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
      )}
    </div>
  )
}

export function Textarea({ label, error, hint, className, id, required, ...props }) {
  const generatedId = useId()
  const textareaId = id || generatedId
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={textareaId} className="label">
          {label}
          {required && <span className="ml-0.5 text-danger">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        className={cn('textarea', error && 'input-error')}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error ? (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
      )}
    </div>
  )
}
