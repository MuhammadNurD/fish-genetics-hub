import { useCallback, useEffect, useRef } from 'react';
import { getSpecies } from '../data/species';
import { getMilestonesForSpawn, markMilestoneNotified } from '../lib/spawnTracker';

const CHECK_INTERVAL_MS = 60_000;

export function useReminders(spawns, enabled) {
  const permissionRequested = useRef(false);

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'denied';
    if (!permissionRequested.current) {
      permissionRequested.current = true;
      const result = await Notification.requestPermission();
      return result;
    }
    return Notification.permission;
  }, []);

  const checkReminders = useCallback(() => {
    if (!enabled || !('Notification' in window) || Notification.permission !== 'granted') return;

    const today = new Date().toISOString().split('T')[0];

    for (const spawn of spawns) {
      const species = getSpecies(spawn.speciesId);
      if (!species) continue;

      const milestones = getMilestonesForSpawn(spawn, species);
      for (const milestone of milestones) {
        if (!milestone.enabled || milestone.completed || milestone.notified) continue;
        if (milestone.targetDate !== today) continue;

        new Notification(`🐟 ${milestone.name}`, {
          body: `${spawn.pairName}: ${milestone.description}`,
          tag: `${spawn.id}-${milestone.templateId}`,
        });

        markMilestoneNotified(spawn.id, milestone.templateId);
      }
    }
  }, [spawns, enabled]);

  useEffect(() => {
    if (!enabled) return;

    checkReminders();
    const interval = setInterval(checkReminders, CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [checkReminders, enabled]);

  return { requestPermission, checkReminders };
}
