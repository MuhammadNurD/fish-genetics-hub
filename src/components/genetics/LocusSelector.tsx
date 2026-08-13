import type { Locus, ParentGenotype } from '../../types/genetics';
import { getDefaultGenotype } from '../../lib/geneticsEngine';

interface Props {
  locus: Locus;
  parent: ParentGenotype;
  onChange: (parent: ParentGenotype) => void;
}

function getSelection(parent: ParentGenotype, locus: Locus): [string, string] {
  const sel = parent.loci.find((l) => l.locusId === locus.id);
  return sel?.alleles ?? getDefaultGenotype(locus);
}

function setAlleles(
  parent: ParentGenotype,
  locusId: string,
  alleles: [string, string],
): ParentGenotype {
  const existing = parent.loci.find((l) => l.locusId === locusId);
  if (existing) {
    return {
      ...parent,
      loci: parent.loci.map((l) => (l.locusId === locusId ? { ...l, alleles } : l)),
    };
  }
  return {
    ...parent,
    loci: [...parent.loci, { locusId, alleles }],
  };
}

export function LocusSelector({ locus, parent, onChange }: Props) {
  const current = getSelection(parent, locus);
  const [allele1, allele2] = current;

  const updateAllele = (index: 0 | 1, alleleId: string) => {
    const next: [string, string] = index === 0 ? [alleleId, allele2] : [allele1, alleleId];
    onChange(setAlleles(parent, locus.id, next));
  };

  const applyPreset = (preset: [string, string]) => {
    onChange(setAlleles(parent, locus.id, preset));
  };

  const presets: { label: string; alleles: [string, string] }[] = [];

  if (locus.alleles.length === 2) {
    const [a, b] = locus.alleles;
    presets.push(
      { label: `${a.symbol}${a.symbol}`, alleles: [a.id, a.id] },
      { label: `${a.symbol}${b.symbol}`, alleles: [a.id, b.id] },
      { label: `${b.symbol}${b.symbol}`, alleles: [b.id, b.id] },
    );
  } else if (locus.id === 'non-red') {
    presets.push(
      { label: 'NR/NR', alleles: ['NR', 'NR'] },
      { label: 'nr¹/nr¹', alleles: ['nr1', 'nr1'] },
      { label: 'nr²/nr²', alleles: ['nr2', 'nr2'] },
      { label: 'nr¹/nr²', alleles: ['nr1', 'nr2'] },
    );
  }

  return (
    <div className="locus-selector">
      <div className="locus-header">
        <div>
          <span className="locus-name">{locus.name}</span>
          <span className="locus-symbol">{locus.symbol}</span>
        </div>
        <span className={`layer-badge layer-${locus.layer}`}>{locus.layer}</span>
      </div>

      <div className="allele-row">
        <select
          value={allele1}
          onChange={(e) => updateAllele(0, e.target.value)}
          aria-label={`${locus.name} allele 1`}
        >
          {locus.alleles.map((a) => (
            <option key={a.id} value={a.id}>
              {a.symbol} — {a.label}
            </option>
          ))}
        </select>
        <span className="allele-separator">×</span>
        <select
          value={allele2}
          onChange={(e) => updateAllele(1, e.target.value)}
          aria-label={`${locus.name} allele 2`}
        >
          {locus.alleles.map((a) => (
            <option key={a.id} value={a.id}>
              {a.symbol} — {a.label}
            </option>
          ))}
        </select>
      </div>

      {presets.length > 0 && (
        <div className="preset-row">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              className={`preset-btn ${allele1 === p.alleles[0] && allele2 === p.alleles[1] ? 'active' : ''}`}
              onClick={() => applyPreset(p.alleles)}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {locus.notes && <p className="locus-note">{locus.notes}</p>}
    </div>
  );
}
