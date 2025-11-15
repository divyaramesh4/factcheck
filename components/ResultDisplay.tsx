import React from 'react';
import { FactCheckResult, Verdict } from '../types';

interface ResultDisplayProps {
  result: FactCheckResult;
}

const CredibilityScore: React.FC<{ score: number }> = ({ score }) => {
  const getScoreColor = () => {
    if (score < 40) return 'text-red-400';
    if (score < 70) return 'text-yellow-400';
    return 'text-green-400';
  };

  const circumference = 2 * Math.PI * 45; // radius is 45
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex-shrink-0 flex items-center justify-center w-32 h-32">
      <svg className="w-full h-full" viewBox="0 0 100 100">
        {/* Background circle */}
        <circle
          className="text-slate-700"
          strokeWidth="10"
          stroke="currentColor"
          fill="transparent"
          r="45"
          cx="50"
          cy="50"
        />
        {/* Progress circle */}
        <circle
          className={getScoreColor()}
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r="45"
          cx="50"
          cy="50"
          transform="rotate(-90 50 50)"
          style={{ transition: 'stroke-dashoffset 0.5s ease-out' }}
        />
      </svg>
      <div className={`absolute flex flex-col items-center justify-center ${getScoreColor()}`}>
        <span className="text-4xl font-bold">{score}</span>
        <span className="text-xs font-medium -mt-1 tracking-wider">SCORE</span>
      </div>
    </div>
  );
};


const CheckCircleIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const XCircleIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const ExclamationIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
);

const QuestionMarkCircleIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.546-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);


const verdictStyles: { [key in Verdict]: {
    bgColor: string;
    textColor: string;
    borderColor: string;
    icon: React.ReactNode;
} } = {
  [Verdict.TRUE]: {
    bgColor: 'bg-green-900/50',
    textColor: 'text-green-300',
    borderColor: 'border-green-500/50',
    icon: <CheckCircleIcon className="h-8 w-8 text-green-400" />
  },
  [Verdict.FALSE]: {
    bgColor: 'bg-red-900/50',
    textColor: 'text-red-300',
    borderColor: 'border-red-500/50',
    icon: <XCircleIcon className="h-8 w-8 text-red-400" />
  },
  [Verdict.MISLEADING]: {
    bgColor: 'bg-yellow-900/50',
    textColor: 'text-yellow-300',
    borderColor: 'border-yellow-500/50',
    icon: <ExclamationIcon className="h-8 w-8 text-yellow-400" />
  },
  [Verdict.MIXTURE]: {
    bgColor: 'bg-orange-900/50',
    textColor: 'text-orange-300',
    borderColor: 'border-orange-500/50',
    icon: <ExclamationIcon className="h-8 w-8 text-orange-400" />
  },
  [Verdict.UNVERIFIABLE]: {
    bgColor: 'bg-slate-700/50',
    textColor: 'text-slate-300',
    borderColor: 'border-slate-500/50',
    icon: <QuestionMarkCircleIcon className="h-8 w-8 text-slate-400" />
  },
};

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result }) => {
  const styles = verdictStyles[result.verdict];

  return (
    <div className={`mt-6 p-6 border rounded-lg shadow-lg transition-all duration-300 ease-in-out ${styles.bgColor} ${styles.borderColor}`}>
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <CredibilityScore score={result.credibilityScore} />
        <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-3">
                {styles.icon}
                <h2 className={`text-3xl font-bold ${styles.textColor}`}>{result.verdict}</h2>
            </div>
            <p className="mt-2 text-slate-300 leading-relaxed">{result.explanation}</p>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-700/50">
          <h3 className="text-lg font-semibold text-slate-300 mb-2">Score Analysis</h3>
          <p className="text-slate-200 leading-relaxed">{result.scoreExplanation}</p>
      </div>
      
      {result.sources && result.sources.length > 0 && (
        <div className="mt-6 pt-4 border-t border-slate-700/50">
          <h3 className="text-lg font-semibold text-slate-300 mb-2">Sources</h3>
          <ul className="space-y-2 list-disc list-inside">
            {result.sources.map((source, index) => (
              <li key={index} className="text-slate-400">
                <a 
                  href={source.url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-blue-400 hover:text-blue-300 hover:underline transition-colors"
                >
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ResultDisplay;