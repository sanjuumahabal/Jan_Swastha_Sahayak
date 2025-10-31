import React from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { type StateData, type StateBudgetData } from '../types';

interface DashboardProps {
  stateData: StateData[];
  budgetData: StateBudgetData[];
  selectedState: string;
  setSelectedState: (state: string) => void;
  isLoading: boolean;
  error: string | null;
  selectedBudgetYear: number;
  setSelectedBudgetYear: (year: number) => void;
}

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white p-4 rounded-lg shadow-md flex items-center space-x-4">
        <div className="bg-blue-100 text-blue-600 p-3 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm text-slate-500">{title}</p>
            <p className="text-2xl font-bold text-slate-800">{value}</p>
        </div>
    </div>
);

const Dashboard: React.FC<DashboardProps> = ({ stateData, budgetData, selectedState, setSelectedState, isLoading, error, selectedBudgetYear, setSelectedBudgetYear }) => {
  if (isLoading) {
    return <div className="p-6 bg-white rounded-lg shadow-lg text-center text-slate-500">Loading dashboard data...</div>;
  }
  if (error) {
    return <div className="p-6 bg-red-100 border border-red-400 text-red-700 rounded-lg shadow-lg text-center">{error}</div>;
  }

  // --- Data Processing ---
  const isAllIndia = selectedState === 'All India';
  
  const filteredStateData = isAllIndia ? stateData : stateData.filter(s => s.name === selectedState);
  const filteredBudgetData = isAllIndia ? budgetData.filter(b => b.year === selectedBudgetYear) : budgetData.filter(b => b.state === selectedState && b.year === selectedBudgetYear);

  const totalDoctors = filteredStateData.reduce((sum, s) => sum + s.doctors, 0);
  const totalIcuBeds = filteredStateData.reduce((sum, s) => sum + s.icuBeds.total, 0);
  const totalHospitals = filteredStateData.reduce((sum, s) => sum + s.hospitals, 0);
  const totalVaccineBudget = filteredBudgetData.reduce((sum, b) => sum + b.vaccines, 0);

  // Chart data
  const top5StatesByBeds = [...stateData].sort((a, b) => b.icuBeds.total - a.icuBeds.total).slice(0, 5);
  const top5StatesByBudget = [...budgetData.filter(b => b.year === selectedBudgetYear)].sort((a,b) => (b.vaccines + b.infrastructure + b.salaries) - (a.vaccines + a.infrastructure + a.salaries)).slice(0, 5);
  
  const resourceChartData = isAllIndia ? top5StatesByBeds.map(s => ({ name: s.name, 'ICU Beds': s.icuBeds.total, 'Doctors': s.doctors })) : [{ name: selectedState, 'ICU Beds': totalIcuBeds, 'Doctors': totalDoctors, 'Hospitals': totalHospitals }];
  const budgetChartData = isAllIndia ? top5StatesByBudget.map(b => ({ name: b.state, 'Total Budget': b.vaccines + b.infrastructure + b.salaries })) : filteredBudgetData.map(b => ({ name: b.state, 'Vaccines': b.vaccines, 'Infrastructure': b.infrastructure, 'Salaries': b.salaries }));

  const nationalIcuTotal = stateData.reduce((sum, s) => sum + s.icuBeds.total, 0);
  const pieChartData = top5StatesByBeds.map(s => ({ name: s.name, value: s.icuBeds.total }));
  pieChartData.push({ name: 'Others', value: nationalIcuTotal - pieChartData.reduce((sum, d) => sum + d.value, 0)});
  const PIE_COLORS = ['#3b82f6', '#84cc16', '#f97316', '#ef4444', '#6366f1', '#8b5cf6'];

  const allStateNames = ["All India", ...stateData.map(s => s.name).sort()];
  const availableYears = Array.from(new Set(budgetData.map(b => b.year))).sort((a, b) => a - b);

  return (
    <div className="space-y-6">
        <div className="bg-white p-4 rounded-lg shadow-md">
            <label htmlFor="state-select" className="block text-sm font-medium text-slate-600 mb-1">Select State/UT</label>
            <select id="state-select" value={selectedState} onChange={(e) => setSelectedState(e.target.value)} className="w-full p-2 border border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-slate-800">
                {allStateNames.map(name => <option key={name} value={name}>{name}</option>)}
            </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Hospitals" value={totalHospitals.toLocaleString()} icon={<BedIcon/>} />
            <StatCard title="Total Doctors" value={totalDoctors.toLocaleString()} icon={<UsersIcon/>} />
            <StatCard title="Total ICU Beds" value={totalIcuBeds.toLocaleString()} icon={<BedIcon/>} />
            <StatCard title={`${selectedBudgetYear} Vaccine Budget (Cr)`} value={`₹${totalVaccineBudget.toLocaleString()}`} icon={<SyringeIcon/>} />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white p-4 rounded-lg shadow-md h-96 grid grid-rows-[auto_1fr]">
                <h3 className="font-semibold text-slate-700 mb-4">{isAllIndia ? 'Top 5 States by Resources' : `Resource Overview: ${selectedState}`}</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={resourceChartData} layout={isAllIndia ? "vertical" : "horizontal"} margin={{ top: 5, right: 20, left: 20, bottom: isAllIndia ? 5 : 45 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        {isAllIndia ? <XAxis type="number" /> : <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} height={60} />}
                        {isAllIndia ? <YAxis type="category" dataKey="name" width={80} /> : <YAxis />}
                        <Tooltip />
                        <Legend verticalAlign="top" height={36}/>
                        <Bar dataKey="ICU Beds" fill="#3b82f6" />
                        <Bar dataKey="Doctors" fill="#84cc16" />
                        { !isAllIndia && <Bar dataKey="Hospitals" fill="#f97316" />}
                    </BarChart>
                </ResponsiveContainer>
            </div>
             <div className="bg-white p-4 rounded-lg shadow-md h-96 grid grid-rows-[auto_1fr]">
                <h3 className="font-semibold text-slate-700 mb-4">National ICU Bed Contribution (%)</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={pieChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                             {pieChartData.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                        </Pie>
                        <Tooltip formatter={(value: number) => `${((value / nationalIcuTotal) * 100).toFixed(1)}%`} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md h-[26rem] grid grid-rows-[auto_1fr]">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-slate-700">{isAllIndia ? `Top 5 States by ${selectedBudgetYear} Budget (Cr)` : `${selectedBudgetYear} Budget Allocation (Cr)`}</h3>
                    <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-slate-600">Year:</span>
                        {availableYears.map(year => (
                            <button key={year} onClick={() => setSelectedBudgetYear(year)} className={`px-3 py-1 text-sm rounded-md transition-colors ${selectedBudgetYear === year ? 'bg-blue-600 text-white font-semibold shadow' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>
                                {year}
                            </button>
                        ))}
                    </div>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={budgetChartData} margin={{ top: 5, right: 20, left: -10, bottom: 45 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} height={60}/>
                        <YAxis />
                        <Tooltip />
                        <Legend verticalAlign="top" height={36}/>
                        {isAllIndia ? 
                            <Bar dataKey="Total Budget" fill="#3b82f6" /> :
                            <>
                                <Bar dataKey="Vaccines" stackId="a" fill="#3b82f6" />
                                <Bar dataKey="Infrastructure" stackId="a" fill="#84cc16" />
                                <Bar dataKey="Salaries" stackId="a" fill="#f97316" />
                            </>
                        }
                    </BarChart>
                </ResponsiveContainer>
            </div>
    </div>
  );
};

// Icons
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197M15 11a4 4 0 110-5.292" /></svg>;
const BedIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>;
const SyringeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 7.879l-1.414-1.414L15.586 3.586l1.414 1.414-2.879 2.879zm-1.414 1.414l-4.243 4.243-1.414-1.414 4.243-4.243 1.414 1.414zm-.707.707l-2.828 2.828-1.414-1.414 2.828-2.828 1.414 1.414zm-4.242 4.242L3.586 19.414l1.414 1.414 2.829-2.828-1.414-1.414zm5.656 2.829l-1.414-1.414 4.243-4.243 1.414 1.414-4.243 4.243z" /></svg>;

export default Dashboard;