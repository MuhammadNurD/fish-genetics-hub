import type {
  MilestoneInstance,
  SpawnMilestoneTemplate,
  SpawnRecord,
  SpeciesDefinition,
} from '../types/genetics';

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function daysBetween(from: string, to: string): number {
  const a = new Date(from);
  const b = new Date(to);
  const diff = b.getTime() - a.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export function getMilestonesForSpawn(
  spawn: SpawnRecord,
  species: SpeciesDefinition,
): MilestoneInstance[] {
  const templates = species.defaultMilestones ?? [];
  const completedKey = `spawn-completed-${spawn.id}`;

  let completedIds: string[] = [];
  try {
    completedIds = JSON.parse(localStorage.getItem(completedKey) ?? '[]');
  } catch {
    completedIds = [];
  }

  let notifiedIds: string[] = [];
  try {
    notifiedIds = JSON.parse(localStorage.getItem(`spawn-notified-${spawn.id}`) ?? '[]');
  } catch {
    notifiedIds = [];
  }

  return templates.map((template) => {
    const override = spawn.milestoneOverrides?.[template.id];
    const enabled = override?.enabled ?? true;
    const days = override?.customDays ?? template.daysFromSpawn;

    return {
      templateId: template.id,
      name: template.name,
      description: template.description,
      category: template.category,
      targetDate: addDays(spawn.spawnDate, days),
      daysFromSpawn: days,
      enabled,
      completed: completedIds.includes(template.id),
      notified: notifiedIds.includes(template.id),
    };
  });
}

export function getMilestoneStatus(milestone: MilestoneInstance): 'upcoming' | 'today' | 'overdue' | 'completed' {
  if (milestone.completed) return 'completed';

  const today = new Date().toISOString().split('T')[0];
  if (milestone.targetDate === today) return 'today';
  if (milestone.targetDate < today) return 'overdue';
  return 'upcoming';
}

export function getDaysUntil(targetDate: string): number {
  const today = new Date().toISOString().split('T')[0];
  return daysBetween(today, targetDate);
}

export function saveCompletedMilestone(spawnId: string, templateId: string, completed: boolean): void {
  const key = `spawn-completed-${spawnId}`;
  let ids: string[] = [];
  try {
    ids = JSON.parse(localStorage.getItem(key) ?? '[]');
  } catch {
    ids = [];
  }

  if (completed) {
    if (!ids.includes(templateId)) ids.push(templateId);
  } else {
    ids = ids.filter((id) => id !== templateId);
  }

  localStorage.setItem(key, JSON.stringify(ids));
}

export function markMilestoneNotified(spawnId: string, templateId: string): void {
  const key = `spawn-notified-${spawnId}`;
  let ids: string[] = [];
  try {
    ids = JSON.parse(localStorage.getItem(key) ?? '[]');
  } catch {
    ids = [];
  }
  if (!ids.includes(templateId)) {
    ids.push(templateId);
    localStorage.setItem(key, JSON.stringify(ids));
  }
}

export function createSpawnRecord(
  speciesId: string,
  data: Pick<SpawnRecord, 'pairName' | 'maleName' | 'femaleName' | 'spawnDate' | 'notes' | 'clutchSize'>,
): SpawnRecord {
  return {
    id: generateId(),
    speciesId,
    ...data,
    createdAt: new Date().toISOString(),
  };
}

export const MILESTONE_CATEGORY_LABELS: Record<SpawnMilestoneTemplate['category'], string> = {
  development: 'Development',
  feeding: 'Feeding',
  care: 'Care',
  breeding: 'Breeding',
};

export const MILESTONE_CATEGORY_COLORS: Record<SpawnMilestoneTemplate['category'], string> = {
  development: '#4fc3f7',
  feeding: '#81c784',
  care: '#ffb74d',
  breeding: '#ce93d8',
};
