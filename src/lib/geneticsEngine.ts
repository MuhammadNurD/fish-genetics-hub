import type {
  GenotypeSelection,
  Locus,
  LocusCrossResult,
  ParentGenotype,
  PhenotypeResult,
} from '../types/genetics';

function sortAllelePair(a: string, b: string): [string, string] {
  return a <= b ? [a, b] : [b, a];
}

function genotypeKey(alleles: [string, string]): string {
  const [a, b] = sortAllelePair(alleles[0], alleles[1]);
  return a === b ? `${a}${a}` : `${a}${b}`;
}

function getAlleleSymbol(locus: Locus, alleleId: string): string {
  return locus.alleles.find((a) => a.id === alleleId)?.symbol ?? alleleId;
}

function formatGenotypeDisplay(locus: Locus, alleles: [string, string]): string {
  const [a, b] = sortAllelePair(alleles[0], alleles[1]);
  const symA = getAlleleSymbol(locus, a);
  const symB = getAlleleSymbol(locus, b);
  return a === b ? `${symA}${symA}` : `${symA}${symB}`;
}

function crossSingleLocus(
  locus: Locus,
  parent1: [string, string],
  parent2: [string, string],
): LocusCrossResult {
  const gametes1 = [parent1[0], parent1[1]];
  const gametes2 = [parent2[0], parent2[1]];

  const punnettSquare: string[][] = [];
  const genotypeCounts = new Map<string, { alleles: [string, string]; count: number }>();

  for (const g1 of gametes1) {
    const row: string[] = [];
    for (const g2 of gametes2) {
      const alleles = sortAllelePair(g1, g2);
      const key = genotypeKey(alleles);
      row.push(formatGenotypeDisplay(locus, alleles));
      const existing = genotypeCounts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        genotypeCounts.set(key, { alleles, count: 1 });
      }
    }
    punnettSquare.push(row);
  }

  const total = 4;
  const genotypeProbabilities = Array.from(genotypeCounts.entries()).map(([gt, data]) => ({
    genotype: gt,
    alleles: data.alleles,
    probability: data.count / total,
  }));

  const phenotypeProbabilities = derivePhenotypes(locus, genotypeProbabilities);

  return {
    locus,
    punnettSquare,
    genotypeProbabilities,
    phenotypeProbabilities,
  };
}

function derivePhenotypes(
  locus: Locus,
  genotypes: { genotype: string; alleles: [string, string]; probability: number }[],
): { label: string; probability: number }[] {
  const phenotypeMap = new Map<string, number>();

  for (const gt of genotypes) {
    const label = getPhenotypeLabel(locus, gt.alleles);
    phenotypeMap.set(label, (phenotypeMap.get(label) ?? 0) + gt.probability);
  }

  return Array.from(phenotypeMap.entries())
    .map(([label, probability]) => ({ label, probability }))
    .sort((a, b) => b.probability - a.probability);
}

function getPhenotypeLabel(locus: Locus, alleles: [string, string]): string {
  const [a, b] = alleles;
  const has = (id: string) => a === id || b === id;
  const homozygous = (id: string) => a === id && b === id;
  const heterozygous = a !== b;

  switch (locus.id) {
    case 'iridescent-blue':
      if (homozygous('Bl')) return 'Turquoise';
      if (homozygous('bl')) return 'Steel Blue';
      return 'Royal Blue';

    case 'spread':
      return has('Si') ? 'Full Spread Iridescence' : 'Minimal Spread (Wild-type)';

    case 'marble':
      return has('Mb') ? 'Marble (carrier or expressed)' : 'Non-marble (stable)';

    case 'extended-red':
      return has('Er') ? 'Extended Red' : 'Normal Red Distribution';

    case 'red-loss':
      return has('Rl') ? 'Red Loss (variable)' : 'No Red Loss';

    case 'non-red':
      if (homozygous('nr1')) return 'Yellow (non-red)';
      if (homozygous('nr2')) return 'Orange (non-red)';
      if (heterozygous && has('nr1') && has('nr2')) return 'Yellow-Orange intermediate';
      if (has('nr1') || has('nr2')) return 'Non-red carrier';
      return 'Normal red layer';

    case 'melano':
      if (homozygous('m')) return 'Melano Black (mm)';
      if (heterozygous && has('m')) return 'Melano carrier (hidden)';
      return 'Normal black (non-melano)';

    case 'cambodian':
      return homozygous('c') ? 'Cambodian (flesh body)' : has('c') ? 'Cambodian carrier' : 'Non-cambodian';

    case 'blond':
      if (homozygous('b')) return 'Blond / Bright';
      if (heterozygous && has('b')) return 'Blond carrier (hidden)';
      return 'Normal black density';

    case 'opaque':
      if (homozygous('Op')) return 'Full Opaque';
      if (heterozygous && has('Op')) return 'Opaque (single dose)';
      return 'Non-opaque';

    case 'metallic':
      if (homozygous('Cu')) return 'Full Metallic / Dragon';
      if (heterozygous && has('Cu')) return 'Metallic carrier (partial)';
      return 'Non-metallic';

    case 'double-tail':
      if (homozygous('dt')) return 'Double Tail';
      if (heterozygous && has('dt')) return 'Single tail (dt carrier)';
      return 'Single Tail';

    default: {
      if (locus.inheritance === 'dominant' && locus.dominantAlleleId) {
        return has(locus.dominantAlleleId) ? `Dominant (${locus.name})` : `Recessive (${locus.name})`;
      }
      return formatGenotypeDisplay(locus, alleles);
    }
  }
}

export function crossLocus(
  locus: Locus,
  parent1Selection: GenotypeSelection | undefined,
  parent2Selection: GenotypeSelection | undefined,
): LocusCrossResult | null {
  if (!parent1Selection || !parent2Selection) return null;
  return crossSingleLocus(locus, parent1Selection.alleles, parent2Selection.alleles);
}

export function crossAllLoci(
  loci: Locus[],
  parent1: ParentGenotype,
  parent2: ParentGenotype,
): LocusCrossResult[] {
  return loci
    .map((locus) => {
      const p1 = parent1.loci.find((g) => g.locusId === locus.id);
      const p2 = parent2.loci.find((g) => g.locusId === locus.id);
      return crossLocus(locus, p1, p2);
    })
    .filter((r): r is LocusCrossResult => r !== null);
}

/** Combine independent locus outcomes into full offspring genotype combinations */
export function combineMultiLocus(
  crossResults: LocusCrossResult[],
): PhenotypeResult[] {
  if (crossResults.length === 0) return [];

  let combinations: PhenotypeResult[] = [
    {
      label: '',
      probability: 1,
      genotypeKey: '',
      genotypes: [],
    },
  ];

  for (const result of crossResults) {
    const next: PhenotypeResult[] = [];

    for (const combo of combinations) {
      for (const gt of result.genotypeProbabilities) {
        const pheno = result.phenotypeProbabilities.find((p) => {
          const gtLabel = getPhenotypeLabel(result.locus, gt.alleles);
          return p.label === gtLabel;
        });

        const partLabel = pheno?.label ?? formatGenotypeDisplay(result.locus, gt.alleles);
        const newGenotypes = [
          ...combo.genotypes,
          { locusId: result.locus.id, alleles: gt.alleles, probability: gt.probability },
        ];
        next.push({
          label: combo.label ? `${combo.label} · ${partLabel}` : partLabel,
          probability: combo.probability * gt.probability,
          genotypeKey: combo.genotypeKey ? `${combo.genotypeKey}|${result.locus.id}:${gt.genotype}` : `${result.locus.id}:${gt.genotype}`,
          genotypes: newGenotypes,
        });
      }
    }

    combinations = next;
  }

  // Merge identical labels
  const merged = new Map<string, PhenotypeResult>();
  for (const c of combinations) {
    const existing = merged.get(c.label);
    if (existing) {
      existing.probability += c.probability;
    } else {
      merged.set(c.label, { ...c });
    }
  }

  return Array.from(merged.values()).sort((a, b) => b.probability - a.probability);
}

export function getDefaultGenotype(locus: Locus): [string, string] {
  const wildTypeAllele = locus.alleles[locus.alleles.length - 1]?.id ?? locus.alleles[0].id;
  const dominant = locus.dominantAlleleId;

  switch (locus.id) {
    case 'iridescent-blue':
      return ['Bl', 'bl'];
    case 'spread':
      return ['Si', 'Si'];
    case 'marble':
      return ['+', '+'];
    case 'extended-red':
      return ['r', 'r'];
    case 'red-loss':
      return ['rl', 'rl'];
    case 'non-red':
      return ['NR', 'NR'];
    case 'melano':
      return ['M', 'M'];
    case 'cambodian':
      return ['C', 'C'];
    case 'blond':
      return ['B', 'B'];
    case 'opaque':
      return ['+op', '+op'];
    case 'metallic':
      return ['+cu', '+cu'];
    case 'double-tail':
      return ['Dt', 'Dt'];
    default:
      if (dominant) return [dominant, dominant];
      return [wildTypeAllele, wildTypeAllele];
  }
}

export function createEmptyParent(label: string, loci: Locus[]): ParentGenotype {
  return {
    label,
    sex: 'unknown',
    loci: loci.map((locus) => ({
      locusId: locus.id,
      alleles: getDefaultGenotype(locus),
    })),
  };
}

export function formatPercent(probability: number): string {
  return `${(probability * 100).toFixed(1)}%`;
}
