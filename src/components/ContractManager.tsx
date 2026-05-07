import { useState } from 'react';
import { Plus, X, Edit2, Trash2 } from 'lucide-react';
import { AppData, Contract, ContractType } from '../types';
import { generateId } from '../utils/storage';
import { formatDate, daysUntil } from '../utils/formatters';

interface Props {
  data: AppData;
  onChange: (data: AppData) => void;
}

const CONTRACT_TYPES: ContractType[] = ['正社員', '契約社員', '請負契約', '派遣契約'];

const emptyContract = (): Omit<Contract, 'id'> => ({
  employeeId: '',
  contractType: '請負契約',
  startDate: '',
  endDate: '',
  autoRenewal: false,
  vendorCompany: '',
  vendorContact: '',
  contractDoc: '',
  memo: '',
});

export default function ContractManager({ data, onChange }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Contract, 'id'>>(emptyContract());
  const [filterEmp, setFilterEmp] = useState('');

  const externalTypes: ContractType[] = ['請負契約', '派遣契約'];

  function openAdd() {
    setEditId(null);
    setForm(emptyContract());
    setShowForm(true);
  }

  function openEdit(c: Contract) {
    setEditId(c.id);
    setForm({ ...c });
    setShowForm(true);
  }

  function save() {
    if (!form.employeeId || !form.startDate || !form.endDate) return;
    if (editId) {
      onChange({ ...data, contracts: data.contracts.map((c) => (c.id === editId ? { ...form, id: editId } : c)) });
    } else {
      onChange({ ...data, contracts: [...data.contracts, { ...form, id: generateId() }] });
    }
    setShowForm(false);
  }

  function del(id: string) {
    if (!confirm('この契約を削除しますか？')) return;
    onChange({ ...data, contracts: data.contracts.filter((c) => c.id !== id) });
  }

  const getEmpName = (id: string) => data.employees.find((e) => e.id === id)?.name ?? '不明';

  const filtered = data.contracts.filter((c) =>
    !filterEmp || getEmpName(c.employeeId).includes(filterEmp)
  );

  // グループ: 人員ごと
  const grouped = data.employees
    .filter((e) => !filterEmp || e.name.includes(filterEmp))
    .map((e) => ({
      emp: e,
      contracts: filtered.filter((c) => c.employeeId === e.id)
        .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()),
    }))
    .filter((g) => g.contracts.length > 0);

  function urgencyClass(endDate: string) {
    const days = daysUntil(endDate);
    if (days < 0) return 'text-gray-400';
    if (days <= 30) return 'text-red-600 font-semibold';
    if (days <= 60) return 'text-yellow-600 font-semibold';
    return 'text-gray-700';
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3 items-center">
        <input
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="氏名で絞り込み"
          value={filterEmp}
          onChange={(e) => setFilterEmp(e.target.value)}
        />
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
          <Plus size={16} /> 契約登録
        </button>
      </div>

      {grouped.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-8 text-center text-gray-400">契約データなし</div>
      ) : (
        grouped.map(({ emp, contracts }) => (
          <div key={emp.id} className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="px-5 py-3 border-b border-gray-100 font-medium text-gray-700">{emp.name} <span className="text-xs text-gray-400">{emp.nameKana}</span></div>
            <div className="divide-y divide-gray-50">
              {contracts.map((c) => (
                <div key={c.id} className="px-5 py-3 flex items-start gap-4">
                  <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-gray-400">契約種別</p>
                      <p className="text-gray-700">{c.contractType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">期間</p>
                      <p className="text-gray-700">{formatDate(c.startDate)} 〜 <span className={urgencyClass(c.endDate)}>{formatDate(c.endDate)}</span></p>
                    </div>
                    {externalTypes.includes(c.contractType) && c.vendorCompany && (
                      <div>
                        <p className="text-xs text-gray-400">委託先</p>
                        <p className="text-gray-700">{c.vendorCompany}</p>
                        {c.vendorContact && <p className="text-xs text-gray-500">担当: {c.vendorContact}</p>}
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-gray-400">自動更新</p>
                      <p className="text-gray-700">{c.autoRenewal ? 'あり' : 'なし'}</p>
                    </div>
                    {c.memo && (
                      <div className="col-span-2 md:col-span-4">
                        <p className="text-xs text-gray-400">メモ</p>
                        <p className="text-gray-600">{c.memo}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => openEdit(c)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"><Edit2 size={14} /></button>
                    <button onClick={() => del(c.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">{editId ? '契約編集' : '契約登録'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="overflow-y-auto p-6 space-y-4 text-sm">
              <Field label="人員 *">
                <select className={inputCls} value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                  <option value="">選択してください</option>
                  {data.employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </Field>
              <Field label="契約種別">
                <select className={inputCls} value={form.contractType} onChange={(e) => setForm({ ...form, contractType: e.target.value as ContractType })}>
                  {CONTRACT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="開始日 *">
                  <input type="date" className={inputCls} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                </Field>
                <Field label="終了日 *">
                  <input type="date" className={inputCls} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                </Field>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="autoRenewal" checked={form.autoRenewal} onChange={(e) => setForm({ ...form, autoRenewal: e.target.checked })} className="rounded" />
                <label htmlFor="autoRenewal" className="text-gray-600">自動更新あり</label>
              </div>
              {externalTypes.includes(form.contractType) && (
                <>
                  <Field label="委託先会社名">
                    <input className={inputCls} value={form.vendorCompany ?? ''} onChange={(e) => setForm({ ...form, vendorCompany: e.target.value })} />
                  </Field>
                  <Field label="担当者名">
                    <input className={inputCls} value={form.vendorContact ?? ''} onChange={(e) => setForm({ ...form, vendorContact: e.target.value })} />
                  </Field>
                </>
              )}
              <Field label="契約書番号・備考">
                <input className={inputCls} value={form.contractDoc ?? ''} onChange={(e) => setForm({ ...form, contractDoc: e.target.value })} />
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
