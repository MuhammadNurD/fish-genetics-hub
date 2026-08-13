export function applyAiSuggestions(parent, analysis, locusIdsToApply) {
  const updatedLoci = parent.loci.map((selection) => {
    const suggestion = analysis.suggestedLoci.find((s) => s.locusId === selection.locusId);
    if (!suggestion) return selection;
    if (locusIdsToApply && !locusIdsToApply.has(selection.locusId)) return selection;
    return { ...selection, alleles: suggestion.alleles };
  });

  return {
    ...parent,
    sex: analysis.sex !== 'unknown' ? analysis.sex : parent.sex,
    loci: updatedLoci,
    aiAnalysis: analysis,
  };
}

export function getConfidenceLabel(confidence) {
  switch (confidence) {
    case 'high':
      return 'High confidence';
    case 'medium':
      return 'Medium confidence';
    case 'low':
      return 'Low confidence — verify manually';
  }
}
