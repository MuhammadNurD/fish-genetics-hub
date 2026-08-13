import type { LocusCrossResult } from '../../types/genetics';
import { formatPercent } from '../../lib/geneticsEngine';

interface Props {
  result: LocusCrossResult;
  expanded?: boolean;
}

export function LocusCrossCard({ result, expanded = false }: Props) {
  const { locus, punnettSquare, genotypeProbabilities, phenotypeProbabilities } = result;

  return (
    <div className="locus-cross-card">
      <div className="cross-card-header">
        <div>
          <h4>{locus.name}</h4>
          <span className="cross-symbol">{locus.symbol}</span>
        </div>
        <span className={`layer-badge layer-${locus.layer}`}>{locus.layer}</span>
      </div>

      <div className="cross-results-grid">
        <div className="punnett-section">
          <h5>Punnett Square</h5>
          <table className="punnett-table">
            <tbody>
              {punnettSquare.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="prob-section">
          <h5>Genotypes</h5>
          <ul className="prob-list">
            {genotypeProbabilities.map((g) => (
              <li key={g.genotype}>
                <span className="prob-label">{g.genotype}</span>
                <span className="prob-value">{formatPercent(g.probability)}</span>
                <div className="prob-bar">
                  <div className="prob-fill" style={{ width: `${g.probability * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="prob-section">
          <h5>Phenotypes</h5>
          <ul className="prob-list">
            {phenotypeProbabilities.map((p) => (
              <li key={p.label}>
                <span className="prob-label">{p.label}</span>
                <span className="prob-value">{formatPercent(p.probability)}</span>
                <div className="prob-bar">
                  <div
                    className="prob-fill phenotype-fill"
                    style={{ width: `${p.probability * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {expanded && locus.notes && <p className="cross-note">{locus.notes}</p>}
    </div>
  );
}
