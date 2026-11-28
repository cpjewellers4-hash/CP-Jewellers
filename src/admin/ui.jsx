// Shared admin form controls in the site's design language.

export function Field({ id, label, hint, error, as = 'input', className = '', ...rest }) {
  const Tag = as;
  return (
    <div className={className}>
      {label && <label htmlFor={id} className="label mb-1.5 block px-1 text-xs text-muted">{label}</label>}
      <Tag id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined}
        className={`w-full rounded-2xl bg-white/85 px-4 py-3 text-[0.95rem] outline-none ring-1 transition-shadow placeholder:text-muted/60 focus:bg-white focus:ring-2 ${error ? 'ring-red-400' : 'ring-line focus:ring-cocoa'}`} {...rest} />
      {error ? <p id={`${id}-e`} role="alert" className="mt-1 px-1 text-xs text-red-600">{error}</p> : hint && <p id={`${id}-h`} className="mt-1 px-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Segmented({ label, value, options, onChange }) {
  return (
    <div>
      {label && <p className="label mb-1.5 px-1 text-xs text-muted">{label}</p>}
      <div className="flex flex-wrap gap-1 rounded-2xl bg-ivory p-1" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)}
            className={`flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition-colors ${value === o.id ? 'bg-cocoa text-cream' : 'text-cocoa hover:bg-sand'}`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label, hint }) {
  return (
    <button type="button" role="switch" aria-checked={!!checked} onClick={() => onChange(!checked)} className="flex shrink-0 items-start gap-3 text-left text-sm">
      <span className={`relative mt-0.5 block h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${checked ? 'bg-cocoa' : 'bg-line'}`}>
        <span className={`absolute left-0.5 top-0.5 block h-5 w-5 rounded-full bg-cream shadow transition-transform duration-300 ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
      </span>
      {(label || hint) && <span>{label}{hint && <span className="block text-xs text-muted">{hint}</span>}</span>}
    </button>
  );
}

export function Card({ title, description, actions, children, className = '' }) {
  return (
    <section className={`rounded-[24px] bg-[#EFE4D6] p-4 sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-display text-2xl">{title}</h2>}
            {description && <p className="mt-1 max-w-xl text-sm text-muted">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function IconBtn({ label, onClick, disabled, children, danger }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label}
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-30 ${danger ? 'hover:bg-red-100 hover:text-red-700' : 'hover:bg-sand'}`}>
      {children}
    </button>
  );
}

export function PageTitle({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display text-4xl sm:text-5xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Move an item inside an array (immutable). */
export const moveItem = (arr, from, to) => {
  if (to < 0 || to >= arr.length) return arr;
  const next = [...arr];
  const [x] = next.splice(from, 1);
  next.splice(to, 0, x);
  return next;
};
