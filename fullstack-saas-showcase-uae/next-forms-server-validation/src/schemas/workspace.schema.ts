import { z } from 'zod';

export const workspaceSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  description: z.string().max(500).optional(),
  region: z.enum(['us-east', 'eu-west', 'ap-south']),
});

export type WorkspaceFormValues = z.infer<typeof workspaceSchema>;

/** Simulates server-side validation response format. */
export function createServerValidationError(
  errors: { field: keyof WorkspaceFormValues; error: string }[],
): Error {
  return new Error(JSON.stringify(errors));
}

export async function saveWorkspace(
  data: Partial<WorkspaceFormValues>,
): Promise<void> {
  await new Promise((r) => setTimeout(r, 500));

  if (data.slug === 'taken-slug') {
    throw createServerValidationError([
      { field: 'slug', error: 'This slug is already in use' },
    ]);
  }
}
