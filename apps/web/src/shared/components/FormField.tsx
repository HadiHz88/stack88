import { useId, type InputHTMLAttributes, type Ref } from 'react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> & {
  label: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
};

export function FormField({ label, error, type = 'text', ...inputProps }: Props) {
  const inputId = useId();
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium" htmlFor={inputId}>
        {label}
      </label>
      <input
        {...inputProps}
        aria-describedby={error === undefined ? undefined : errorId}
        aria-invalid={error === undefined ? undefined : true}
        className="rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        id={inputId}
        type={type}
      />
      {error === undefined ? null : (
        <p className="text-sm text-danger" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
