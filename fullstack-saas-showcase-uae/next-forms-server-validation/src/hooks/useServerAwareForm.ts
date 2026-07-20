import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback } from 'react';
import {
  DefaultValues,
  FieldErrors,
  FieldValues,
  Path,
  Resolver,
  useForm,
  UseFormReturn,
} from 'react-hook-form';
import { ZodSchema } from 'zod';

interface ServerFieldError<T extends FieldValues> {
  field: Path<T>;
  error: string;
}

export interface UseServerAwareFormProps<T extends FieldValues> {
  schema?: ZodSchema<T>;
  resolver?: Resolver<T>;
  defaultValues?: DefaultValues<T>;
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
}

export interface UseServerAwareFormReturn<T extends FieldValues>
  extends UseFormReturn<T> {
  handleFormError: (error: Error) => void;
  handleFormSuccess: (message: string) => void;
  filterOptionalValues: (data: T) => Partial<T>;
  isDirty: boolean;
  errors: FieldErrors<T>;
}

export function useServerAwareForm<T extends FieldValues>({
  schema,
  resolver,
  defaultValues,
  onSuccess,
  onError,
}: UseServerAwareFormProps<T>): UseServerAwareFormReturn<T> {
  const form = useForm<T>({
    resolver: resolver ?? (schema ? zodResolver(schema) : undefined),
    defaultValues,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: true,
  });

  const { formState, setError } = form;
  const { dirtyFields, errors } = formState;

  const handleFormSuccess = useCallback(
    (message: string) => {
      onSuccess?.(message);
    },
    [onSuccess],
  );

  const handleFormError = useCallback(
    (error: Error) => {
      try {
        const parsed: unknown = JSON.parse(error.message);

        if (Array.isArray(parsed)) {
          (parsed as ServerFieldError<T>[]).forEach(({ field, error: msg }) => {
            setError(field, { type: 'server', message: msg });
          });
          onError?.('Validation failed — check highlighted fields');
          return;
        }

        if (typeof parsed === 'string') {
          onError?.(parsed);
          return;
        }
      } catch {
        // Not JSON — fall through
      }

      onError?.(error.message);
    },
    [onError, setError],
  );

  const filterOptionalValues = useCallback(
    (data: T): Partial<T> => {
      return Object.fromEntries(
        Object.entries(data).filter(([key, value]) => {
          const hasValue = value !== undefined && value !== null && value !== '';
          const wasModified = key in dirtyFields;
          const wasInDefaults =
            defaultValues && key in defaultValues && defaultValues[key as keyof T];
          return hasValue || (wasModified && wasInDefaults);
        }),
      ) as Partial<T>;
    },
    [dirtyFields, defaultValues],
  );

  return {
    ...form,
    handleFormError,
    handleFormSuccess,
    filterOptionalValues,
    isDirty: Object.keys(dirtyFields).length > 0,
    errors,
  };
}
