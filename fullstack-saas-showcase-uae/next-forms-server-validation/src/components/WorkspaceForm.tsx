import React, { useState } from 'react';

import { useServerAwareForm } from '../hooks/useServerAwareForm';
import {
  saveWorkspace,
  workspaceSchema,
  WorkspaceFormValues,
} from '../schemas/workspace.schema';

export function WorkspaceForm() {
  const [status, setStatus] = useState<string | null>(null);

  const form = useServerAwareForm<WorkspaceFormValues>({
    schema: workspaceSchema,
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      region: 'us-east',
    },
    onSuccess: (msg) => setStatus(msg),
    onError: (msg) => setStatus(msg),
  });

  const onSubmit = form.handleSubmit(async (data) => {
    const payload = form.filterOptionalValues(data);
    try {
      await saveWorkspace(payload);
      form.handleFormSuccess('Workspace saved successfully');
    } catch (error) {
      form.handleFormError(error as Error);
    }
  });

  return (
    <form onSubmit={onSubmit} className="workspace-form">
      <h2>Create Workspace</h2>

      <label>
        Name
        <input {...form.register('name')} />
        {form.errors.name && <span>{form.errors.name.message}</span>}
      </label>

      <label>
        Slug
        <input {...form.register('slug')} placeholder="my-workspace" />
        {form.errors.slug && <span>{form.errors.slug.message}</span>}
      </label>

      <label>
        Description
        <textarea {...form.register('description')} />
      </label>

      <label>
        Region
        <select {...form.register('region')}>
          <option value="us-east">US East</option>
          <option value="eu-west">EU West</option>
          <option value="ap-south">AP South</option>
        </select>
      </label>

      <button type="submit" disabled={!form.isDirty}>
        Save
      </button>

      {status && <p className="workspace-form__status">{status}</p>}
    </form>
  );
}
