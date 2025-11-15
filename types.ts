export enum Verdict {
  TRUE = 'True',
  FALSE = 'False',
  MISLEADING = 'Misleading',
  UNVERIFIABLE = 'Unverifiable',
  MIXTURE = 'Mixture of True and False'
}

export interface Source {
  title: string;
  url: string;
}

export interface FactCheckResult {
  verdict: Verdict;
  explanation: string;
  sources: Source[];
  credibilityScore: number;
  scoreExplanation: string;
}