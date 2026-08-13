import { LocusSelector } from './LocusSelector';
import { ParentPhotoAnalyzer } from './ParentPhotoAnalyzer';

export function ParentGenotypeForm({ species, parent, onChange, accent, onLociActivated }) {
  const layers = ['iridescent', 'black', 'red', 'pattern', 'modifier', 'fin'];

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
          onChange={(e) => onChange({ ...parent, sex: e.target.value })}
          className="sex-select"
        >
          <option value="unknown">Sex unknown</option>
          <option value="male">♂ Male</option>
          <option value="female">♀ Female</option>
        </select>
      </div>

      <ParentPhotoAnalyzer
        species={species}
        parent={parent}
        onChange={onChange}
        expectedSex={parent.sex === 'unknown' ? undefined : parent.sex}
        accent={accent}
        onLociActivated={onLociActivated}
      />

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
