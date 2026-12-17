import {
  useFormState,
  type FieldPath,
  type FieldValues,
  type UseFormReturn,
} from 'react-hook-form';

// react-hook-form mutates `errors` in place and `form` never changes identity, so the React
// Compiler would cache a lookup made through either; the `formState` returned here is new on
// every update.
export function useFieldErrors<TValues extends FieldValues, TContext, TTransformed>(
  form: UseFormReturn<TValues, TContext, TTransformed>,
  toMessage: (message: string | undefined) => string | undefined,
) {
  const formState = useFormState({ control: form.control });

  return (name: FieldPath<TValues>): string | undefined =>
    toMessage(form.getFieldState(name, formState).error?.message);
}
