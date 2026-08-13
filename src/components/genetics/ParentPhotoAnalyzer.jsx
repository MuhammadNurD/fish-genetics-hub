import { useRef, useState } from 'react';
import { analyzeFishPhoto, fileToBase64 } from '../../lib/analyzeFishPhoto';
import { applyAiSuggestions, getConfidenceLabel } from '../../lib/applyAiSuggestions';

export function ParentPhotoAnalyzer({ species, parent, onChange, expectedSex, accent, onLociActivated }) {
  const fileInputRef = useRef(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [selectedSuggestions, setSelectedSuggestions] = useState(() => new Set());

  const handleFileSelect = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;

    setError(null);
    const previewUrl = URL.createObjectURL(file);
    onChange({
      ...parent,
      photo: { previewUrl, fileName: file.name },
      aiAnalysis: undefined,
    });
    setSelectedSuggestions(new Set());
  };

  const handleAnalyze = async () => {
    const input = fileInputRef.current;
    const file = input?.files?.[0];
    if (!file) {
      setError('Choose a photo first.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const { base64, mimeType } = await fileToBase64(file);
      const analysis = await analyzeFishPhoto({
        imageBase64: base64,
        mimeType,
        speciesId: species.id,
        expectedSex,
      });

      onChange({ ...parent, aiAnalysis: analysis });
      setSelectedSuggestions(new Set(analysis.suggestedLoci.map((s) => s.locusId)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleSuggestion = (locusId) => {
    setSelectedSuggestions((prev) => {
      const next = new Set(prev);
      if (next.has(locusId)) next.delete(locusId);
      else next.add(locusId);
      return next;
    });
  };

  const handleApplySuggestions = () => {
    if (!parent.aiAnalysis) return;
    onChange(applyAiSuggestions(parent, parent.aiAnalysis, selectedSuggestions));
    onLociActivated?.(Array.from(selectedSuggestions));
  };

  const handleClearPhoto = () => {
    if (parent.photo?.previewUrl) {
      URL.revokeObjectURL(parent.photo.previewUrl);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
    onChange({ ...parent, photo: undefined, aiAnalysis: undefined });
    setSelectedSuggestions(new Set());
    setError(null);
  };

  const analysis = parent.aiAnalysis;

  return (
    <section className={`photo-analyzer photo-analyzer-${accent}`}>
      <div className="photo-analyzer-header">
        <h4>Photo assistant</h4>
        <p>Upload a clear side photo. AI will suggest genotypes and explain what it sees.</p>
      </div>

      <div className="photo-upload-row">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="photo-file-input"
          onChange={(e) => void handleFileSelect(e.target.files?.[0])}
        />
        {parent.photo ? (
          <div className="photo-preview-wrap">
            <img src={parent.photo.previewUrl} alt={`${parent.label} preview`} className="photo-preview" />
            {parent.photo.fileName && <span className="photo-filename">{parent.photo.fileName}</span>}
          </div>
        ) : (
          <button type="button" className="photo-dropzone" onClick={() => fileInputRef.current?.click()}>
            <span className="photo-dropzone-icon">📷</span>
            <span>Add photo</span>
          </button>
        )}
      </div>

      <div className="photo-actions">
        <button
          type="button"
          className="btn-primary"
          onClick={() => void handleAnalyze()}
          disabled={isAnalyzing || !parent.photo}
        >
          {isAnalyzing ? 'Analyzing…' : 'Analyze with AI'}
        </button>
        {parent.photo && (
          <button type="button" className="text-btn" onClick={handleClearPhoto}>
            Remove photo
          </button>
        )}
      </div>

      {error && <p className="photo-error">{error}</p>}

      {analysis && (
        <div className="ai-analysis-panel card">
          <div className="ai-analysis-header">
            <h5>What the AI sees</h5>
            <span className={`confidence-badge confidence-${analysis.sexConfidence}`}>
              {getConfidenceLabel(analysis.sexConfidence)} sex
            </span>
          </div>

          <p className="ai-phenotype-summary">{analysis.phenotypeSummary}</p>

          <div className="ai-trait-chips">
            {analysis.visualTraits.map((trait) => (
              <span key={trait} className="trait-chip">
                {trait}
              </span>
            ))}
          </div>

          <div className="ai-learning-box">
            <strong>Learning note</strong>
            <p>{analysis.learningNotes}</p>
          </div>

          {analysis.sex !== 'unknown' && (
            <p className="ai-sex-line">
              Suggested sex: <strong>{analysis.sex === 'male' ? '♂ Male' : '♀ Female'}</strong> —{' '}
              {analysis.sexReasoning}
            </p>
          )}

          {analysis.suggestedLoci.length > 0 && (
            <div className="ai-suggestions">
              <h6>Suggested genotypes</h6>
              <p className="ai-suggestions-hint">
                Check the traits you want applied to the form below, then click Apply. You can always adjust alleles
                manually.
              </p>
              <ul className="suggestion-list">
                {analysis.suggestedLoci.map((suggestion) => {
                  const locus = species.loci.find((l) => l.id === suggestion.locusId);
                  return (
                    <li key={suggestion.locusId} className="suggestion-item">
                      <label className="suggestion-label">
                        <input
                          type="checkbox"
                          checked={selectedSuggestions.has(suggestion.locusId)}
                          onChange={() => toggleSuggestion(suggestion.locusId)}
                        />
                        <span className="suggestion-main">
                          <span className="suggestion-locus">{locus?.symbol ?? suggestion.locusId}</span>
                          <span className="suggestion-phenotype">{suggestion.phenotypeLabel}</span>
                          <span className={`confidence-badge confidence-${suggestion.confidence}`}>
                            {getConfidenceLabel(suggestion.confidence)}
                          </span>
                        </span>
                      </label>
                      <p className="suggestion-reasoning">{suggestion.reasoning}</p>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleApplySuggestions}
                disabled={selectedSuggestions.size === 0}
              >
                Apply {selectedSuggestions.size} suggestion{selectedSuggestions.size === 1 ? '' : 's'} to form
              </button>
            </div>
          )}

          {analysis.limitations.length > 0 && (
            <ul className="ai-limitations">
              {analysis.limitations.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
