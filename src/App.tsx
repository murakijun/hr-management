import { useState, useEffect } from 'react';
import Navigation, { TabId } from './components/Navigation';
import Dashboard from './components/Dashboard';
import EmployeeList from './components/EmployeeList';
import ContractManager from './components/ContractManager';
import CostManager from './components/CostManager';
import SkillManager from './components/SkillManager';
import WorkRecordManager from './components/WorkRecordManager';
import { AppData } from './types';
import { loadData, saveData } from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [data, setData] = useState<AppData>(loadData);

  useEffect(() => {
    saveData(data);
  }, [data]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-gradient-to-r from-blue-700 to-blue-600 text-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <div>
            <h1 className="text-lg font-bold leading-none">人材管理システム</h1>
            <p className="text-xs text-blue-200 mt-0.5">請負・派遣契約 人材管理</p>
          </div>
        </div>
      </header>

      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' && <Dashboard data={data} />}
        {activeTab === 'employees' && <EmployeeList data={data} onChange={setData} />}
        {activeTab === 'contracts' && <ContractManager data={data} onChange={setData} />}
        {activeTab === 'costs' && <CostManager data={data} onChange={setData} />}
        {activeTab === 'skills' && <SkillManager data={data} />}
        {activeTab === 'workrecords' && <WorkRecordManager data={data} onChange={setData} />}
      </main>
    </div>
  );
}
