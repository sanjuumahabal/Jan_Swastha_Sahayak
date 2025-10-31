export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface StateData {
  id: string;
  name: string;
  hospitals: number;
  doctors: number;
  totalBeds: number;
  icuBeds: {
    total: number;
    occupied: number;
  };
  ventilators: {
    total: number;
    inUse: number;
  };
}

export interface StateBudgetData {
  year: number;
  state: string; // Changed from district to state
  vaccines: number;
  infrastructure: number;
  salaries: number;
}
