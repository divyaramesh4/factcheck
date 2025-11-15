
import React, { useState, useCallback } from 'react';
import { checkFact } from './services/geminiService';
import { FactCheckResult } from './types';
import Loader from './components/Loader';
import ResultDisplay from './components/ResultDisplay';

const App: React.FC = () => {
  const [claim, setClaim] = useState<string>('');
  const [result, setResult] = useState<FactCheckResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!claim.trim()) {
      setError('Please enter a claim to check.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const factCheckResult = await checkFact(claim);
      setResult(factCheckResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [claim]);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-3xl mx-auto">
        <header className="text-center my-8">
          <h1 className="text-5xl sm:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
            FlashFact
          </h1>
          <p className="mt-4 text-lg text-slate-400">
            Your AI-powered lightning-fast fact-checker.
          </p>
        </header>

        <main>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 sm:p-8 shadow-2xl backdrop-blur-sm">
            <form onSubmit={handleSubmit}>
              <label htmlFor="claim-input" className="block text-lg font-medium text-slate-300 mb-2">
                Enter a news claim or statement
              </label>
              <textarea
                id="claim-input"
                value={claim}
                onChange={(e) => setClaim(e.target.value)}
                placeholder="e.g., 'A study shows that chocolate cures all diseases...'"
                className="w-full h-32 p-4 bg-slate-900 border border-slate-600 rounded-md text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-none placeholder-slate-500"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !claim.trim()}
                className="mt-4 w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-500/50 transform hover:scale-105 disabled:scale-100"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                    <span>Checking...</span>
                  </>
                ) : (
                  'Check Fact'
                )}
              </button>
            </form>
          </div>
          
          <div className="mt-6">
            {isLoading && <Loader />}
            {error && (
              <div className="bg-red-900/50 border border-red-500/50 text-red-300 p-4 rounded-lg text-center">
                <strong>Error:</strong> {error}
              </div>
            )}
            {result && <ResultDisplay result={result} />}
          </div>
        </main>

        <footer className="text-center text-slate-500 text-sm mt-12 pb-4">
            <p>Powered by Google's Gemini API. Results are AI-generated and should be verified.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
