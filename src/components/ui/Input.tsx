import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef, ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  rows?: number;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label, error, icon, className = '', ...props
}, ref) => {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-slate-600">{label}</label>}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          className={[
            'w-full bg-white border rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400',
            'transition-all duration-150 outline-none',
            'focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100',
            error ? 'border-red-300' : 'border-slate-200',
            icon ? 'pl-9' : '',
            className,
          ].join(' ')}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
});
Input.displayName = 'Input';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({
  label, error, rows = 4, className = '', ...props
}, ref) => {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-slate-600">{label}</label>}
      <textarea
        ref={ref}
        rows={rows}
        className={[
          'w-full bg-white border rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400',
          'transition-all duration-150 outline-none resize-none',
          'focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100',
          error ? 'border-red-300' : 'border-slate-200',
          className,
        ].join(' ')}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
});
Textarea.displayName = 'Textarea';
