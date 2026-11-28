/** Rounded form field matching the card design (input, select or textarea). */
export default function Field({ id, label, error, as = 'input', className = '', ...rest }) {
  const Tag = as;
  return (
    <div className={className}>
      <label htmlFor={id} className="label mb-2 block px-1 text-xs text-muted">{label}</label>
      <Tag
        id={id}
        name={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className={`w-full rounded-2xl bg-white/80 px-4 py-3.5 text-base outline-none ring-1 transition-shadow placeholder:text-muted/60 focus:bg-white focus:ring-2 ${error ? 'ring-red-400' : 'ring-line focus:ring-cocoa'}`}
        {...rest}
      />
      {error && <p id={`${id}-err`} role="alert" className="mt-1.5 px-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
