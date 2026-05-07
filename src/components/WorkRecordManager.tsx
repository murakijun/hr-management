import { useState } from 'react';
import { Plus, X, Edit2, Trash2 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { AppData, WorkRecord } from '../types';
import { generateId } from '../utils/storage';
import { formatYearMonth, formatPercent, currentYearMonth } from '../utils/formatters';

interface Props {
  data: AppData;
  onChange: (data: AppData) => void;
}

const emptyRecord = (): Omit<WorkRecord, 'id'> => {
  const { year, month } = currentYearMonth();
  return { employeeId: '', year, month, scheduledHours: 160, actualHours: 0, memo: '' };
};

export default function WorkRecordManager({ data, onChange }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<WorkRecord, 'id'>>(emptyRecord());
  const [viewYear, setViewYear] = useState(currentYearMonth().year);
  const [filterEmp, setFilterEmp] = useState('');

  function openAdd() {
    setEditId(null);
    setForm(emptyRecord());
    setShowForm(true);
  }

  function openEdit(r: WorkRecord) {
    setEditId(r.id);
    setForm({ ...r });
    setShowForm(true);
  }

  function save() {
    if (!form.employeeId) return;
    if (editId) {
      onChange({ ...data, workRecords: data.workRecords.map((r) => (r.id === editId ? { ...form, id: editId } : r)) });
    } else {
      onChange({ ...data, workRecords: [...data.workRecords, { ...form, id: generateId() }] });
    }
    setShowForm(false);
  }

  function del(id: string) {
    if (!confirm('この稼働記録を削除しますか？')) return;
    onChange({ ...data, workRecords: data.workRecords.filter((r) => r.id !== id) });
  }

  const getEmpName = (id: string) => data.employees.find((e) => e.id === id)?.name ?? '不明';

  // 年間月別グラフ（選択人員 or 全体）
  const selectedEmpId = filterEmp ? data.employees.find((e) => e.name.includes(filterEmp))?.id ?? null : null;
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const recs = data.workRecords.filter(
      (r) => r.year === viewYear && r.month === month && (!selectedEmpId || r.employeeId === selectedEmpId)
    );
    const scheduled = recs.reduce((s, r) => s + r.scheduledHours, 0);
    const actual = recs.reduce((s, r) => s + r.actualHours, 0);
    return { label: `${month}月`, scheduled, actual };
  });

  // 一覧
  const sorted = [...data.workRecords]
    .filter((r) => !filterEmp || getEmpName(r.employeeId).includes(filterEmp))
    .sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      return b.month - a.month;
    });

  function utilizationColor(rate: number) {
    if (rate >= 95) return 'text-green-600';
    if (rate >= 80) return 'text-blue-600';
    if (rate >= 60) return 'text-yellow-600';
    return 'text-red-500';
  }

  return (
    <div className="space-y-5">
      {/* フィルタ・追加 */}
      <div className="flex gap-3 items-center">
        <input
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="氏名で絞り込み"
          value={filterEmp}
          onChange={(e) => setFilterEmp(e.target.value)}
        />
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
          <Plus size={16} /> 稼働記録を追加
        </button>
      </div>

      {/* 年間グラフ */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-gray-700">{viewYear}年 月別稼働時間</h2>
          <div className="flex gap-2">
            <button onClick={() => setViewYear((y) => y - 1)} className="px-2 py-1 text-sm border border-gray-200 rounded hover:bg-gray-50">◀</button>
            <span className="px-3 py-1 text-sm">{viewYear}年</span>
            <button onClick={() => setViewYear((y) => y + 1)} className="px-2 py-1 text-sm border border-gray-200 rounded hover:bg-gray-50">▶</button>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v: number) => `${v}h`} />
            <Legend />
            <Bar dataKey="scheduled" name="所定時間" fill="#e5e7eb" radius={[4, 4, 0, 0]} />
            <Bar dataKey="actual" name="実稼働時間" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 一覧テーブル */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">年月</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">人員</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">所定時間</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">実稼働時間</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">稼働率</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">メモ</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {sorted.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-gray-400">データなし</td></tr>
            ) : (
              sorted.map((r) => {
                const rate = r.scheduledHours > 0 ? (r.actualHours / r.scheduledHours) * 100 : 0;
                return (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-700">{formatYearMonth(r.year, r.month)}</td>
                    <td className="px-4 py-3 text-gray-700">{getEmpName(r.employeeId)}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{r.scheduledHours}h</td>
                    <td className="px-4 py-3 text-right text-gray-700 font-medium">{r.actualHours}h</td>
                    <td className={`px-4 py-3 text-right font-semibold ${utilizationColor(rate)}`}>{formatPercent(rate)}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{r.memo || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(r)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"><Edit2 size={13} /></button>
                        <button onClick={() => del(r.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">{editId ? '稼働記録編集' : '稼働記録追加'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <Field label="人員 *">
                <select className={inputCls} value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                  <option value="">選択してください</option>
                  {data.employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="年">
                  <input type="number" className={inputCls} value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} />
                </Field>
                <Field label="月">
                  <input type="number" min={1} max={12} className={inputCls} value={form.month} onChange={(e) => setForm({ ...form, month: Number(e.target.value) })} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="所定時間（h）">
                  <input type="number" className={inputCls} value={form.scheduledHours} onChange={(e) => setForm({ ...form, scheduledHours: Number(e.target.value) })} />
                </Field>
                <Field label="実稼働時間（h）">
                  <input type="number" className={inputCls} value={form.actualHours} onChange={(e) => setForm({ ...form, actualHours: Number(e.target.value) })} />
                </Field>
              </div>
              {form.scheduledHours > 0 && (
                <p className="text-xs text-gray-500">
                  稼働率: <span className={`font-semibold ${utilizationColor((form.actualHours / form.scheduledHours) * 100)}`}>
                    {formatPercent((form.actualHours / form.scheduledHours) * 100)}
                  </span>
                </p>
              )}
              <Field label="メモ">
                <textarea className={inputCls} rows={2} value={form.memo} onChange={(e) => setForm({ ...form, memo: e.target.value })} />
              </Field>
              <div className="flex gap-3 pt-2">
                <button onClick={save} className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">保存</button>
                <button onClick={() => setShowForm(false)} className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200">キャンセル</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inputCls = 'w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-gray-500 text-xs mb-1">{label}</label>
      {children}
    </div>
  );
}

