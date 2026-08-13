import { useMemo, useState } from 'react';
import type { MilestoneInstance, SpawnRecord, SpeciesDefinition } from '../../types/genetics';
import {
  createSpawnRecord,
  getDaysUntil,
  getMilestoneStatus,
  getMilestonesForSpawn,
  MILESTONE_CATEGORY_COLORS,
  MILESTONE_CATEGORY_LABELS,
  saveCompletedMilestone,
} from '../../lib/spawnTracker';

interface Props {
  species: SpeciesDefinition;
  spawns: SpawnRecord[];
  onSpawnsChange: (spawns: SpawnRecord[]) => void;
  remindersEnabled: boolean;
  onRemindersEnabledChange: (enabled: boolean) => void;
  onRequestNotificationPermission: () => Promise<NotificationPermission | 'unsupported'>;
}

function MilestoneRow({
  milestone,
  onToggleComplete,
}: {
  milestone: MilestoneInstance;
  onToggleComplete: (templateId: string, completed: boolean) => void;
}) {
  const status = getMilestoneStatus(milestone);
  const daysUntil = getDaysUntil(milestone.targetDate);

  return (
    <div className={`milestone-row status-${status} ${milestone.enabled ? '' : 'disabled'}`}>
      <label className="milestone-check">
        <input
          type="checkbox"
          checked={milestone.completed}
          onChange={(e) => onToggleComplete(milestone.templateId, e.target.checked)}
        />
        <span className="checkmark" />
      </label>

      <div className="milestone-body">
        <div className="milestone-top">
          <span className="milestone-name">{milestone.name}</span>
          <span
            className="category-tag"
            style={{ backgroundColor: `${MILESTONE_CATEGORY_COLORS[milestone.category]}22`, color: MILESTONE_CATEGORY_COLORS[milestone.category] }}
          >
            {MILESTONE_CATEGORY_LABELS[milestone.category]}
          </span>
        </div>
        <p className="milestone-desc">{milestone.description}</p>
        <div className="milestone-meta">
          <span>Day {milestone.daysFromSpawn}</span>
          <span>{milestone.targetDate}</span>
          {status === 'upcoming' && <span className="days-until">in {daysUntil} days</span>}
          {status === 'today' && <span className="days-until today-badge">Today!</span>}
          {status === 'overdue' && <span className="days-until overdue-badge">{Math.abs(daysUntil)} days ago</span>}
        </div>
      </div>
    </div>
  );
}

function SpawnCard({
  spawn,
  species,
  onDelete,
  onUpdate,
}: {
  spawn: SpawnRecord;
  species: SpeciesDefinition;
  onDelete: () => void;
  onUpdate: (spawn: SpawnRecord) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const milestones = useMemo(
    () => getMilestonesForSpawn(spawn, species),
    [spawn, species],
  );

  const completedCount = milestones.filter((m) => m.completed).length;
  const nextMilestone = milestones.find(
    (m) => m.enabled && !m.completed && getMilestoneStatus(m) !== 'completed',
  );

  const handleToggleComplete = (templateId: string, completed: boolean) => {
    saveCompletedMilestone(spawn.id, templateId, completed);
    onUpdate({ ...spawn });
  };

  const ageDays = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const spawnDate = spawn.spawnDate;
    const diff = new Date(today).getTime() - new Date(spawnDate).getTime();
    return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
  }, [spawn.spawnDate]);

  return (
    <article className="spawn-card card">
      <header className="spawn-card-header">
        <div>
          <h3>{spawn.pairName}</h3>
          <p className="spawn-pair">
            ♂ {spawn.maleName} × ♀ {spawn.femaleName}
          </p>
        </div>
        <div className="spawn-actions">
          <span className="age-badge">Day {ageDays}</span>
          <button type="button" className="icon-btn" onClick={() => setExpanded(!expanded)}>
            {expanded ? '−' : '+'}
          </button>
          <button type="button" className="icon-btn danger" onClick={onDelete} title="Delete spawn">
            ×
          </button>
        </div>
      </header>

      <div className="spawn-meta-row">
        <span>Spawned: {spawn.spawnDate}</span>
        {spawn.clutchSize && <span>{spawn.clutchSize} eggs/fry</span>}
        <span>{completedCount}/{milestones.filter((m) => m.enabled).length} milestones</span>
      </div>

      {nextMilestone && (
        <div className="next-milestone-banner">
          <strong>Next:</strong> {nextMilestone.name}
          {getMilestoneStatus(nextMilestone) === 'today' ? ' — today!' : ` — ${nextMilestone.targetDate}`}
        </div>
      )}

      {spawn.notes && <p className="spawn-notes">{spawn.notes}</p>}

      {expanded && (
        <div className="milestones-list">
          {milestones.map((m) => (
            <MilestoneRow
              key={m.templateId}
              milestone={m}
              onToggleComplete={handleToggleComplete}
            />
          ))}
        </div>
      )}
    </article>
  );
}

export function SpawnTracker({
  species,
  spawns,
  onSpawnsChange,
  remindersEnabled,
  onRemindersEnabledChange,
  onRequestNotificationPermission,
}: Props) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    pairName: '',
    maleName: '',
    femaleName: '',
    spawnDate: new Date().toISOString().split('T')[0],
    notes: '',
    clutchSize: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pairName.trim()) return;

    const record = createSpawnRecord(species.id, {
      pairName: form.pairName.trim(),
      maleName: form.maleName.trim() || 'Male',
      femaleName: form.femaleName.trim() || 'Female',
      spawnDate: form.spawnDate,
      notes: form.notes.trim(),
      clutchSize: form.clutchSize ? parseInt(form.clutchSize, 10) : undefined,
    });

    onSpawnsChange([record, ...spawns]);
    setForm({
      pairName: '',
      maleName: '',
      femaleName: '',
      spawnDate: new Date().toISOString().split('T')[0],
      notes: '',
      clutchSize: '',
    });
    setShowForm(false);
  };

  const handleEnableReminders = async () => {
    const permission = await onRequestNotificationPermission();
    if (permission === 'granted') {
      onRemindersEnabledChange(true);
    }
  };

  const sortedSpawns = [...spawns].sort(
    (a, b) => new Date(b.spawnDate).getTime() - new Date(a.spawnDate).getTime(),
  );

  return (
    <div className="spawn-tracker">
      <header className="section-header">
        <div>
          <h2>Spawn & Clutch Tracker</h2>
          <p className="section-subtitle">
            Log spawns and track key milestones — hatch, free-swimming, first feeding, sexing age, and more.
          </p>
        </div>
        <div className="header-actions">
          <label className="reminder-toggle">
            <input
              type="checkbox"
              checked={remindersEnabled}
              onChange={(e) => {
                if (e.target.checked) handleEnableReminders();
                else onRemindersEnabledChange(false);
              }}
            />
            <span>Browser reminders</span>
          </label>
          <button type="button" className="primary-btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Log Spawn'}
          </button>
        </div>
      </header>

      {showForm && (
        <form className="spawn-form card" onSubmit={handleSubmit}>
          <h3>New Spawn</h3>
          <div className="form-grid">
            <label>
              Pair / Clutch name *
              <input
                type="text"
                value={form.pairName}
                onChange={(e) => setForm({ ...form, pairName: e.target.value })}
                placeholder="e.g. Royal Blue HM × Steel DT"
                required
              />
            </label>
            <label>
              Spawn date *
              <input
                type="date"
                value={form.spawnDate}
                onChange={(e) => setForm({ ...form, spawnDate: e.target.value })}
                required
              />
            </label>
            <label>
              Male name
              <input
                type="text"
                value={form.maleName}
                onChange={(e) => setForm({ ...form, maleName: e.target.value })}
                placeholder="Male parent"
              />
            </label>
            <label>
              Female name
              <input
                type="text"
                value={form.femaleName}
                onChange={(e) => setForm({ ...form, femaleName: e.target.value })}
                placeholder="Female parent"
              />
            </label>
            <label>
              Clutch size (optional)
              <input
                type="number"
                min="1"
                value={form.clutchSize}
                onChange={(e) => setForm({ ...form, clutchSize: e.target.value })}
                placeholder="Approx. egg count"
              />
            </label>
            <label className="full-width">
              Notes
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Food plan, tank setup, male removed on day X..."
                rows={3}
              />
            </label>
          </div>
          <button type="submit" className="primary-btn">Save Spawn</button>
        </form>
      )}

      {sortedSpawns.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">🥚</div>
          <h3>No spawns logged yet</h3>
          <p>Log your first spawn to start tracking milestones and get reminders.</p>
          <button type="button" className="primary-btn" onClick={() => setShowForm(true)}>
            Log First Spawn
          </button>
        </div>
      ) : (
        <div className="spawns-list">
          {sortedSpawns.map((spawn) => (
            <SpawnCard
              key={spawn.id}
              spawn={spawn}
              species={species}
              onDelete={() => onSpawnsChange(spawns.filter((s) => s.id !== spawn.id))}
              onUpdate={(updated) =>
                onSpawnsChange(spawns.map((s) => (s.id === updated.id ? updated : s)))
              }
            />
          ))}
        </div>
      )}

      <section className="milestone-reference card">
        <h3>{species.name} Milestone Reference</h3>
        <div className="reference-grid">
          {(species.defaultMilestones ?? []).map((m) => (
            <div key={m.id} className="reference-item">
              <span className="ref-day">Day {m.daysFromSpawn}</span>
              <strong>{m.name}</strong>
              <p>{m.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
