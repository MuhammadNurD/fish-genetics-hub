import type { SpeciesDefinition } from '../../types/genetics';
import { bettaSpecies } from './betta';

const speciesRegistry: Record<string, SpeciesDefinition> = {
  [bettaSpecies.id]: bettaSpecies,
};

export function getSpecies(id: string): SpeciesDefinition | undefined {
  return speciesRegistry[id];
}

export function getAllSpecies(): SpeciesDefinition[] {
  return Object.values(speciesRegistry);
}

export function getDefaultSpecies(): SpeciesDefinition {
  return bettaSpecies;
}
