import React from 'react';

import { useGetAlertPreferences, useUpdateAlertPreferences } from '../hooks/useAlertPreferences';
import { AlertCategory, ResolvedAlertPreference } from '../types/alertPreferences.types';

interface AlertSettingsPanelProps {
  memberId: string;
}

export function AlertSettingsPanel({ memberId }: AlertSettingsPanelProps) {
  const { data, isLoading, error } = useGetAlertPreferences(memberId);
  const { mutate, isPending } = useUpdateAlertPreferences();

  const handleToggle = (
    pref: ResolvedAlertPreference,
    channel: 'inApp' | 'email',
    value: boolean,
  ) => {
    if (!pref.configurable) return;

    mutate({
      preferences: [
        {
          category: pref.category,
          inAppEnabled: channel === 'inApp' ? value : pref.inAppEnabled,
          emailEnabled: channel === 'email' ? value : pref.emailEnabled,
        },
      ],
    });
  };

  if (isLoading) return <div>Loading preferences…</div>;
  if (error) return <div>Failed to load preferences</div>;

  const grouped = groupByGroup(data ?? []);

  return (
    <div className="alert-settings">
      <h2>Notification Settings</h2>
      {Object.entries(grouped).map(([group, prefs]) => (
        <section key={group}>
          <h3>{group}</h3>
          {prefs.map((pref) => (
            <div key={pref.category} className="alert-settings__row">
              <span>{pref.label}</span>
              <label>
                <input
                  type="checkbox"
                  checked={pref.inAppEnabled}
                  disabled={!pref.configurable || isPending}
                  onChange={(e) => handleToggle(pref, 'inApp', e.target.checked)}
                />
                In-app
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={pref.emailEnabled}
                  disabled={!pref.configurable || isPending}
                  onChange={(e) => handleToggle(pref, 'email', e.target.checked)}
                />
                Email
              </label>
              {!pref.configurable && (
                <span className="alert-settings__locked">Required</span>
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

function groupByGroup(
  prefs: ResolvedAlertPreference[],
): Record<string, ResolvedAlertPreference[]> {
  return prefs.reduce<Record<string, ResolvedAlertPreference[]>>((acc, pref) => {
    (acc[pref.group] ??= []).push(pref);
    return acc;
  }, {});
}
