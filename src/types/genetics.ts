/** Inheritance pattern for a single locus */
export type InheritanceType =
  | 'dominant'
  | 'recessive'
  | 'incomplete'
  | 'codominant';

export interface Allele {
  id: string;
  symbol: string;
  label: string;
  description?: string;
}

export interface Locus {
  id: string;
  name: string;
  symbol: string;
  layer: 'iridescent' | 'black' | 'red' | 'pattern' | 'fin' | 'modifier';
  inheritance: InheritanceType;
  alleles: Allele[];
  dominantAlleleId?: string;
  notes?: string;
  /** When true, heterozygous carriers may look like wild type */
  carrierHidden?: boolean;
}

export interface GenotypeSelection {
  locusId: string;
  /** Two allele IDs, order-independent */
  alleles: [string, string];
}

export interface ParentGenotype {
  label: string;
  sex?: 'male' | 'female' | 'unknown';
  loci: GenotypeSelection[];
}

export interface OffspringGenotype {
  locusId: string;
  alleles: [string, string];
  probability: number;
}

export interface PhenotypeResult {
  label: string;
  probability: number;
  genotypeKey: string;
  genotypes: OffspringGenotype[];
}

export interface LocusCrossResult {
  locus: Locus;
  punnettSquare: string[][];
  genotypeProbabilities: { genotype: string; alleles: [string, string]; probability: number }[];
  phenotypeProbabilities: { label: string; probability: number }[];
}

export interface SpeciesDefinition {
  id: string;
  name: string;
  scientificName: string;
  description: string;
  loci: Locus[];
  defaultMilestones?: SpawnMilestoneTemplate[];
}

export interface SpawnMilestoneTemplate {
  id: string;
  name: string;
  description: string;
  daysFromSpawn: number;
  category: 'development' | 'feeding' | 'care' | 'breeding';
}

export interface SpawnRecord {
  id: string;
  speciesId: string;
  pairName: string;
  maleName: string;
  femaleName: string;
  spawnDate: string;
  notes: string;
  clutchSize?: number;
  milestoneOverrides?: Record<string, { enabled: boolean; customDays?: number }>;
  createdAt: string;
}

export interface MilestoneInstance {
  templateId: string;
  name: string;
  description: string;
  category: SpawnMilestoneTemplate['category'];
  targetDate: string;
  daysFromSpawn: number;
  enabled: boolean;
  completed: boolean;
  notified: boolean;
}
