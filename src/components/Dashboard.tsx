import { AlertTriangle, AlertCircle, Users, UserCheck, UserX, TrendingUp } from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';
import { AppData, ContractType } from '../types';
import { daysUntil, formatDate, formatCurrency, formatYearMonth } from '../utils/formatters';

interface Props {
  data: AppData;
}

const CONTRACT_COLORS: Record<ContractType, string> = {
  '正社員': '#3b82f6',
  '契約社員': '#10b981',
  '請負契約': '#f59e0b',
  '派遣契約': '#8b5cf6',
};

export default function Dashboard({ data }: Props) {
  const { employees, contracts, costRecords } = data;
  const today = new Date();

  // アクティブな最新契約を抽出
  const latestContracts = employees.map((emp) => {
    const empContracts = contracts
      .filter((c) => c.employeeId === emp.id)
      .sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime());
    return empContracts[0] ?? null;
  }).filter(Boolean) as typeof contracts;

  const alertRed = latestContracts.filter((c) => {
    const days = daysUntil(c.endDate);
    return days >= 0 && days <= 30;
  });
  const alertYellow = latestContracts.filter((c) => {
    const days = daysUntil(c.endDate);
    return days > 30 && days <= 60;
  });

  // 人員構成サマリー
  const activeEmployees = employees.filter((e) => e.status === '稼働中');
  const inactiveEmployees = employees.filter((e) => e.status === '休止中');

  const contractTypeCounts = (['正社員', '契約社員', '請負契約', '派遣契約'] as ContractType[]).map((type) => ({
    name: type,
    value: employees.filter((e) => e.contractType === type).length,
  })).filter((d) => d.value > 0);

  // 月次費用推移（直近6ヶ月）
  const months: { year: number; month: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    months.push({ year: d.getFullYear(), month: d.getMonth() + 1 });
  }
  const monthlyData = months.map(({ year, month }) => {
    const total = costRecords
      .filter((r) => r.year === year && r.month === month)
      .reduce((sum, r) => sum + r.monthlyAmount, 0);
    return { label: formatYearMonth(year, month), total };
  });

  const getEmployee = (id: string) => employees.find((e) => e.id === id);

  return (
    <div className="space-y-6">
      {/* アラートカード */}
      {(alertRed.length > 0 || alertYellow.length > 0) && (
        <div className="space-y-2">
          {alertRed.map((c) => (
            <div key={c.id} className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-4">
              <AlertCircle className="text-red-500 mt-0.5 shrink-0" size={20} />
              <div>
                <p className="font-semibold text-red-700">
                  【要対応】{getEmployee(c.employeeId)?.name} の契約が{daysUntil(c.endDate)}日後に終了
                </p>
                <p className="text-sm text-red-600">終了日: {formatDate(c.endDate)} / {c.vendorCompany ?? '直接契約'}</p>
              </div>
            </div>
          ))}
          {alertYellow.map((c) => (
            <div key={c.id} className="flex items-start gap-3 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <AlertTriangle className="text-yellow-500 mt-0.5 shrink-0" size={20} />
              <div>
                <p className="font-semibold text-yellow-700">
                  【要確認】{getEmployee(c.employeeId)?.name} の契約が{daysUntil(c.endDate)}日後に終了
                </p>
                <p className="text-sm text-yellow-600">終了日: {formatDate(c.endDate)} / {c.vendorCompany ?? '直接契約'}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* サマリーカード */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard icon={<Users size={24} className="text-blue-500" />} label="総人員数" value={`${employees.length}名`} bg="bg-blue-50" />
        <SummaryCard icon={<UserCheck size={24} className="text-green-500" />} label="稼働中" value={`${activeEmployees.length}名`} bg="bg-green-50" />
        <SummaryCard icon={<UserX size={24} className="text-gray-400" />} label="休止中" value={`${inactiveEmployees.length}名`} bg="bg-gray-50" />
        <SummaryCard
          icon={<TrendingUp size={24} className="text-purple-500" />}
          label="今月費用"
          value={formatCurrency(
            costRecords
              .filter((r) => r.year === today.getFullYear() && r.month === today.getMonth() + 1)
              .reduce((s, r) => s + r.monthlyAmount, 0)
          )}
          bg="bg-purple-50"
        />
      </div>

      {/* グラフ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 人員構成円グラフ */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-base font-semibold text-gray-700 mb-4">人員構成</h2>
          {contractTypeCounts.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">データなし</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={contractTypeCounts} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}名`}>
                  {contractTypeCounts.map((entry) => (
                    <Cell key={entry.name} fill={CONTRACT_COLORS[entry.name as ContractType] ?? '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => `${v}名`} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* 月次費用推移 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-base font-semibold text-gray-700 mb-4">月次費用推移</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => `${(v / 10000).toFixed(0)}万`} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Legend />
              <Line type="monotone" dataKey="total" name="費用合計" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ icon, label, value, bg }: { icon: React.ReactNode; label: string; value: string; bg: string }) {
  return (
    <div className={`${bg} rounded-xl p-4 flex items-center gap-3`}>
      {icon}
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}
