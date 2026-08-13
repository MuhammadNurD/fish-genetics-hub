import type { ParentGenotype, SpeciesDefinition } from '../../types/genetics';
import { LocusSelector } from './LocusSelector';

interface Props {
  species: SpeciesDefinition;
  parent: ParentGenotype;
  onChange: (parent: ParentGenotype) => void;
  accent: 'parent1' | 'parent2';
}

export function ParentGenotypeForm({ species, parent, onChange, accent }: Props) {
  const layers = ['iridescent', 'black', 'red', 'pattern', 'modifier', 'fin'] as const;

  return (
    <div className={`parent-form parent-${accent}`}>
      <div className="parent-form-header">
        <input
          type="text"
          className="parent-label-input"
          value={parent.label}
          onChange={(e) => onChange({ ...parent, label: e.target.value })}
          placeholder="Parent name"
        />
        <select
          value={parent.sex ?? 'unknown'}
          onChange={(e) =>
            onChange({ ...parent, sex: e.target.value as ParentGenotype['sex'] })
          }
          className="sex-select"
        >
          <option value="unknown">Sex unknown</option>
          <option value="male">♂ Male</option>
          <option value="female">♀ Female</option>
        </select>
      </div>

      {layers.map((layer) => {
        const lociInLayer = species.loci.filter((l) => l.layer === layer);
        if (lociInLayer.length === 0) return null;

        return (
          <section key={layer} className="layer-section">
            <h4 className="layer-title">{layer.charAt(0).toUpperCase() + layer.slice(1)} layer</h4>
            <div className="loci-grid">
              {lociInLayer.map((locus) => (
                <LocusSelector
                  key={locus.id}
                  locus={locus}
                  parent={parent}
                  onChange={onChange}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
