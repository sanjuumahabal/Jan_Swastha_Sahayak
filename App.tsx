import React, { useState, useEffect, useCallback } from 'react';
import Chatbot from './components/Chatbot';
import Dashboard from './components/Dashboard';
import { type StateData, type StateBudgetData } from './types';
import { fetchStateData, fetchStateBudgetData } from './services/dataService';

const App: React.FC = () => {
  const [stateData, setStateData] = useState<StateData[]>([]);
  const [budgetData, setBudgetData] = useState<StateBudgetData[]>([]);
  const [selectedState, setSelectedState] = useState<string>('All India');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBudgetYear, setSelectedBudgetYear] = useState<number>(2025);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [states, budgets] = await Promise.all([
        fetchStateData(),
        fetchStateBudgetData()
      ]);
      setStateData(states);
      setBudgetData(budgets);
    } catch (err) {
      setError('Failed to load initial dashboard data.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const allStates = stateData.map(s => s.name);

  return (
    <div className="bg-slate-100 min-h-screen text-slate-800 font-sans">
      <header className="bg-white shadow-md sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
               <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  aria-hidden="true"
                >
                  <title>Jan Swasthya Sahayak Logo</title>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7.5 8.25h9M12 12.75h.008v.008H12v-.008z"
                  />
                </svg>
               <h1 className="text-xl font-bold text-slate-700">Jan Swasthya Sahayak</h1>
            </div>
            <p className="text-sm text-slate-500 hidden md:block">National Health Decision Support Platform</p>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          <div className="lg:w-1/3 flex flex-col">
            <Chatbot setSelectedState={setSelectedState} allStates={allStates} />
          </div>
          <div className="lg:w-2/3 flex flex-col">
            <Dashboard 
              stateData={stateData} 
              budgetData={budgetData} 
              selectedState={selectedState}
              setSelectedState={setSelectedState}
              isLoading={isLoading}
              error={error}
              selectedBudgetYear={selectedBudgetYear}
              setSelectedBudgetYear={setSelectedBudgetYear}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;