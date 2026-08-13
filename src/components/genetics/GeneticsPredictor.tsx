import { useMemo, useState } from 'react';
import type { ParentGenotype, SpeciesDefinition } from '../../types/genetics';
import { combineMultiLocus, createEmptyParent, crossAllLoci, formatPercent } from '../../lib/geneticsEngine';
import { ParentGenotypeForm } from './ParentGenotypeForm';
import { LocusCrossCard } from './LocusCrossCard';

interface Props {
  species: SpeciesDefinition;
}

export function GeneticsPredictor({ species }: Props) {
  const [parent1, setParent1] = useState<ParentGenotype>(() =>
    createEmptyParent('Parent 1 (♂)', species.loci),
  );
  const [parent2, setParent2] = useState<ParentGenotype>(() =>
    createEmptyParent('Parent 2 (♀)', species.loci),
  );
  const [activeLoci, setActiveLoci] = useState<Set<string>>(
    () => new Set(['iridescent-blue', 'spread', 'marble', 'extended-red', 'melano']),
  );
  const [showAllLoci, setShowAllLoci] = useState(false);

  const crossResults = useMemo(() => {
    const filteredLoci = species.loci.filter((l) => activeLoci.has(l.id));
    return crossAllLoci(filteredLoci, parent1, parent2);
  }, [species.loci, activeLoci, parent1, parent2]);

  const combinedOutcomes = useMemo(
    () => combineMultiLocus(crossResults),
    [crossResults],
  );

  const topOutcomes = combinedOutcomes.slice(0, 12);

  const toggleLocus = (locusId: string) => {
    setActiveLoci((prev) => {
      const next = new Set(prev);
      if (next.has(locusId)) next.delete(locusId);
      else next.add(locusId);
      return next;
    });
  };

  const swapParents = () => {
    setParent1(parent2);
    setParent2(parent1);
  };

  return (
    <div className="genetics-predictor">
      <header className="section-header">
        <div>
          <h2>Genetics Predictor</h2>
          <p className="section-subtitle">
            Select parent genotypes for {species.name} ({species.scientificName}). Probabilities update instantly.
          </p>
        </div>
      </header>

      <div className="locus-toggle-bar">
        <span className="toggle-label">Active loci:</span>
        {species.loci.map((locus) => (
          <button
            key={locus.id}
            type="button"
            className={`locus-toggle ${activeLoci.has(locus.id) ? 'active' : ''}`}
            onClick={() => toggleLocus(locus.id)}
          >
            {locus.symbol}
          </button>
        ))}
      </div>

      <div className="parents-grid">
        <ParentGenotypeForm
          species={species}
          parent={parent1}
          onChange={setParent1}
          accent="parent1"
        />
        <div className="swap-container">
          <button type="button" className="swap-btn" onClick={swapParents} title="Swap parents">
            ⇄
          </button>
        </div>
        <ParentGenotypeForm
          species={species}
          parent={parent2}
          onChange={setParent2}
          accent="parent2"
        />
      </div>

      {crossResults.length > 0 && (
        <section className="results-section">
          <div className="combined-summary card">
            <h3>Combined Offspring Profile</h3>
            <p className="summary-note">
              Independent locus probabilities multiplied together. Marble, red loss, and environmental factors
              can cause real-world variation.
            </p>
            <div className="top-outcomes">
              {topOutcomes.map((outcome) => (
                <div key={outcome.genotypeKey} className="outcome-row">
                  <div className="outcome-info">
                    <span className="outcome-label">{outcome.label}</span>
                  </div>
                  <span className="outcome-pct">{formatPercent(outcome.probability)}</span>
                  <div className="prob-bar wide">
                    <div className="prob-fill combined-fill" style={{ width: `${Math.min(outcome.probability * 100, 100)}%` }} />
                  </div>
                </div>
              ))}
              {combinedOutcomes.length > 12 && (
                <p className="more-outcomes">
                  + {combinedOutcomes.length - 12} more combinations at lower probabilities
                </p>
              )}
            </div>
          </div>

          <div className="per-locus-header">
            <h3>Per-Locus Breakdown</h3>
            <button
              type="button"
              className="text-btn"
              onClick={() => setShowAllLoci(!showAllLoci)}
            >
              {showAllLoci ? 'Collapse' : 'Expand all'}
            </button>
          </div>

          <div className="locus-cross-grid">
            {crossResults.map((result) => (
              <LocusCrossCard key={result.locus.id} result={result} expanded={showAllLoci} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
