import {
  AlertCategory,
  StoredAlertPreference,
} from '../domain/alert.types';

export interface AlertPreferenceStore {
  findByMemberId(memberId: string): Promise<StoredAlertPreference[]>;
  findByMemberIdsAndCategory(
    memberIds: string[],
    category: AlertCategory,
  ): Promise<StoredAlertPreference[]>;
  findOne(memberId: string, category: AlertCategory): Promise<StoredAlertPreference | null>;
  upsert(rows: Omit<StoredAlertPreference, 'updatedAt'>[]): Promise<void>;
}

/** In-memory mock persistence — swap for TypeORM/Prisma in production. */
export class MockAlertPreferenceStore implements AlertPreferenceStore {
  private readonly rows = new Map<string, StoredAlertPreference>();

  private key(memberId: string, category: AlertCategory): string {
    return `${memberId}:${category}`;
  }

  async findByMemberId(memberId: string): Promise<StoredAlertPreference[]> {
    return [...this.rows.values()].filter((row) => row.memberId === memberId);
  }

  async findByMemberIdsAndCategory(
    memberIds: string[],
    category: AlertCategory,
  ): Promise<StoredAlertPreference[]> {
    const idSet = new Set(memberIds);
    return [...this.rows.values()].filter(
      (row) => idSet.has(row.memberId) && row.category === category,
    );
  }

  async findOne(
    memberId: string,
    category: AlertCategory,
  ): Promise<StoredAlertPreference | null> {
    return this.rows.get(this.key(memberId, category)) ?? null;
  }

  async upsert(rows: Omit<StoredAlertPreference, 'updatedAt'>[]): Promise<void> {
    const now = new Date();
    for (const row of rows) {
      this.rows.set(this.key(row.memberId, row.category), { ...row, updatedAt: now });
    }
  }
}
