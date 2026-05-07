import { useState } from 'react';
import { Plus, X, Edit2, Trash2 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { AppData, CostRecord } from '../types';
import { generateId } from '../utils/storage';
import { formatCurrency, formatYearMonth, currentYearMonth } from '../utils/formatters';

interface Props {
  data: AppData;
  onChange: (data: AppData) => void;
}

const emptyRecord = (): Omit<CostRecord, 'id'> => {
  const { year, month } = currentYearMonth();
  return { employeeId: '', year, month, hourlyRate: undefined, monthlyAmount: 0, dispatchMarginRate: undefined, memo: '' };
};

export default function CostManager({ data, onChange }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<CostRecord, 'id'>>(emptyRecord());
  const [viewYear, setViewYear] = useState(currentYearMonth().year);

  function openAdd() {
    setEditId(null);
    setForm(emptyRecord());
    setShowForm(true);
  }

  function openEdit(r: CostRecord) {
    setEditId(r.id);
    setForm({ ...r });
    setShowForm(true);
  }

  function save() {
    if (!form.employeeId) return;
    if (editId) {
      onChange({ ...data, costRecords: data.costRecords.map((r) => (r.id === editId ? { ...form, id: editId } : r)) });
    } else {
      onChange({ ...data, costRecords: [...data.costRecords, { ...form, id: generateId() }] });
    }
    setShowForm(false);
  }

  function del(id: string) {
    if (!confirm('この費用記録を削除しますか？')) return;
    onChange({ ...data, costRecords: data.costRecords.filter((r) => r.id !== id) });
  }

  const getEmpName = (id: string) => data.employees.find((e) => e.id === id)?.name ?? '不明';

  // 年間月別グラフ
  const monthlyTotals = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const total = data.costRecords
      .filter((r) => r.year === viewYear && r.month === month)
      .reduce((s, r) => s + r.monthlyAmount, 0);
    return { label: `${month}月`, total };
  });

  const yearTotal = monthlyTotals.reduce((s, m) => s + m.total, 0);

  // 今月サマリー
  const { year: cy, month: cm } = currentYearMonth();
  const thisMonthRecords = data.costRecords.filter((r) => r.year === cy && r.month === cm);
  const thisMonthTotal = thisMonthRecords.reduce((s, r) => s + r.monthlyAmount, 0);

  // 全記録（新しい順）
  const sorted = [...data.costRecords].sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    return b.month - a.month;
  });

  return (
    <div className="space-y-5">
      {/* サマリー */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-gray-400">今月の費用合計</p>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(thisMonthTotal)}</p>
          <p className="text-xs text-gray-400">{thisMonthRecords.length}件の記録</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-gray-400">{viewYear}年 年間合計</p>
          <p className="text-2xl font-bold text-purple-600">{formatCurrency(yearTotal)}</p>
        </div>
      </div>

      {/* 月別グラフ */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-gray-700">{viewYear}年 月別費用</h2>
          <div className="flex gap-2">
            <button onClick={() => setViewYear((y) => y - 1)} className="px-2 py-1 text-sm border border-gray-200 rounded hover:bg-gray-50">◀</button>
            <span className="px-3 py-1 text-sm">{viewYear}年</span>
            <button onClick={() => setViewYear((y) => y + 1)} className="px-2 py-1 text-sm border border-gray-200 rounded hover:bg-gray-50">▶</button>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyTotals}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => `${(v / 10000).toFixed(0)}万`} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v: number) => formatCurrency(v)} />
            <Legend />
            <Bar dataKey="total" name="費用合計" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 追加ボタン */}
      <div className="flex justify-end">
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
          <Plus size={16} /> 費用記録を追加
        </button>
      </div>

      {/* 一覧テーブル */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">年月</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">人員</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">月額費用</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">時間単価</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">マージン率</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">メモ</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {sorted.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 text-gray-400">データなし</td></tr>
            ) : (
              sorted.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-700">{formatYearMonth(r.year, r.month)}</td>
                  <td className="px-4 py-3 text-gray-700">{getEmpName(r.employeeId)}</td>
                  <td className="px-4 py-3 text-right font-medium text-blue-600">{formatCurrency(r.monthlyAmount)}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{r.hourlyRate != null ? formatCurrency(r.hourlyRate) : '-'}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{r.dispatchMarginRate != null ? `${r.dispatchMarginRate}%` : '-'}</td>
                  <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{r.memo || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(r)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"><Edit2 size={13} /></button>
                      <button onClick={() => del(r.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">{editId ? '費用記録編集' : '費用記録追加'}</h2>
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
              <Field label="月額費用（円） *">
                <input type="number" className={inputCls} value={form.monthlyAmount} onChange={(e) => setForm({ ...form, monthlyAmount: Number(e.target.value) })} />
              </Field>
              <Field label="時間単価（円）">
                <input type="number" className={inputCls} value={form.hourlyRate ?? ''} onChange={(e) => setForm({ ...form, hourlyRate: e.target.value ? Number(e.target.value) : undefined })} />
              </Field>
              <Field label="派遣マージン率（%）">
                <input type="number" step="0.1" className={inputCls} value={form.dispatchMarginRate ?? ''} onChange={(e) => setForm({ ...form, dispatchMarginRate: e.target.value ? Number(e.target.value) : undefined })} />
              </Field>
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
