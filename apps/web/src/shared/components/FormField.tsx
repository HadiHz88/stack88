import { useId } from 'react';

type Props = {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'password';
  autoComplete?: string;
  error?: string;
};

export function FormField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  autoComplete,
  error,
}: Props) {
  const inputId = useId();
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium" htmlFor={inputId}>
        {label}
      </label>
      <input
        aria-describedby={error === undefined ? undefined : errorId}
        aria-invalid={error === undefined ? undefined : true}
        autoComplete={autoComplete}
        className="rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        id={inputId}
        name={name}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        value={value}
      />
      {error === undefined ? null : (
        <p className="text-sm text-red-600" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
