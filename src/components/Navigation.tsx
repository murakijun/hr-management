import { LayoutDashboard, Users, FileText, DollarSign, Award, Clock } from 'lucide-react';

export type TabId = 'dashboard' | 'employees' | 'contracts' | 'costs' | 'skills' | 'workrecords';

const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'ダッシュボード', icon: <LayoutDashboard size={18} /> },
  { id: 'employees', label: '人員一覧', icon: <Users size={18} /> },
  { id: 'contracts', label: '契約管理', icon: <FileText size={18} /> },
  { id: 'costs', label: '費用管理', icon: <DollarSign size={18} /> },
  { id: 'skills', label: 'スキル・資格', icon: <Award size={18} /> },
  { id: 'workrecords', label: '稼働・工数', icon: <Clock size={18} /> },
];

interface Props {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export default function Navigation({ activeTab, onTabChange }: Props) {
  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
