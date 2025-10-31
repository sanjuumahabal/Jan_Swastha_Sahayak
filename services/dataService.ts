
import { type StateData, type StateBudgetData } from '../types';

// Cache to store the data after the first fetch to avoid redundant network requests.
let cachedData: { stateData: StateData[], stateBudgetData: StateBudgetData[] } | null = null;

/**
 * Fetches all data from the mockData.json file.
 * Caches the result to improve performance on subsequent calls.
 */
const fetchAllData = async (): Promise<{ stateData: StateData[], stateBudgetData: StateBudgetData[] }> => {
    if (cachedData) {
        return cachedData;
    }
    try {
        console.log("Fetching from /mockData.json...");
        const response = await fetch('/mockData.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        cachedData = data;
        return data;
    } catch (error) {
        console.error("Failed to fetch mock data:", error);
        // Return empty arrays on failure to prevent the app from crashing.
        return { stateData: [], stateBudgetData: [] };
    }
};

export const fetchStateData = async (): Promise<StateData[]> => {
  const data = await fetchAllData();
  return data.stateData;
};

export const fetchStateBudgetData = async (): Promise<StateBudgetData[]> => {
  const data = await fetchAllData();
  return data.stateBudgetData;
};
