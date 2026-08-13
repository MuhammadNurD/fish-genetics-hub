import { bettaSpecies } from './betta';

const speciesRegistry = {
  [bettaSpecies.id]: bettaSpecies,
};

export function getSpecies(id) {
  return speciesRegistry[id];
}

export function getAllSpecies() {
  return Object.values(speciesRegistry);
}

export function getDefaultSpecies() {
  return bettaSpecies;
}
