import { useState } from 'react';
import { Plus, Search, X, ChevronDown } from 'lucide-react';
import { AppData, Employee, ContractType, EmployeeStatus, Certification } from '../types';
import { generateId } from '../utils/storage';
import { formatDate } from '../utils/formatters';

interface Props {
  data: AppData;
  onChange: (data: AppData) => void;
}

const CONTRACT_TYPES: ContractType[] = ['正社員', '契約社員', '請負契約', '派遣契約'];
const STATUSES: EmployeeStatus[] = ['稼働中', '休止中', '退職・契約終了'];

const STATUS_COLORS: Record<EmployeeStatus, string> = {
  '稼働中': 'bg-green-100 text-green-700',
  '休止中': 'bg-yellow-100 text-yellow-700',
  '退職・契約終了': 'bg-gray-100 text-gray-500',
};

const CONTRACT_COLORS: Record<ContractType, string> = {
  '正社員': 'bg-blue-100 text-blue-700',
  '契約社員': 'bg-teal-100 text-teal-700',
  '請負契約': 'bg-orange-100 text-orange-700',
  '派遣契約': 'bg-purple-100 text-purple-700',
};

const emptyEmployee = (): Employee => ({
  id: '',
  name: '',
  nameKana: '',
  contractType: '正社員',
  status: '稼働中',
  department: '',
  position: '',
  joinDate: '',
  email: '',
  phone: '',
  memo: '',
  skills: [],
  certifications: [],
  projects: [],
});

export default function EmployeeList({ data, onChange }: Props) {
  const [search, setSearch] = useState('');
  const [filterContract, setFilterContract] = useState<ContractType | ''>('');
  const [filterStatus, setFilterStatus] = useState<EmployeeStatus | ''>('');
  const [modalEmp, setModalEmp] = useState<Employee | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Employee>(emptyEmployee());
  const [skillInput, setSkillInput] = useState('');
  const [projectInput, setProjectInput] = useState('');

  const filtered = data.employees.filter((e) => {
    const matchSearch =
      !search ||
      e.name.includes(search) ||
      e.nameKana.includes(search) ||
      e.skills.some((s) => s.includes(search));
    const matchContract = !filterContract || e.contractType === filterContract;
    const matchStatus = !filterStatus || e.status === filterStatus;
    return matchSearch && matchContract && matchStatus;
  });

  function openAdd() {
    setForm(emptyEmployee());
    setSkillInput('');
    setProjectInput('');
    setShowForm(true);
  }

  function openEdit(emp: Employee) {
    setForm({ ...emp, skills: [...emp.skills], certifications: emp.certifications.map((c) => ({ ...c })), projects: [...emp.projects] });
    setSkillInput('');
    setProjectInput('');
    setShowForm(true);
  }

  function saveEmployee() {
    if (!form.name.trim()) return;
    const emp: Employee = { ...form, id: form.id || generateId() };
    const employees = form.id
      ? data.employees.map((e) => (e.id === form.id ? emp : e))
      : [...data.employees, emp];
    onChange({ ...data, employees });
    setShowForm(false);
  }

  function deleteEmployee(id: string) {
    if (!confirm('この人員を削除しますか？関連する契約・費用・稼働記録は残ります。')) return;
    onChange({ ...data, employees: data.employees.filter((e) => e.id !== id) });
    setModalEmp(null);
  }

  function addSkill() {
    const s = skillInput.trim();
    if (!s || form.skills.includes(s)) return;
    setForm({ ...form, skills: [...form.skills, s] });
    setSkillInput('');
  }

  function removeSkill(s: string) {
    setForm({ ...form, skills: form.skills.filter((x) => x !== s) });
  }

  function addProject() {
    const p = projectInput.trim();
    if (!p || form.projects.includes(p)) return;
    setForm({ ...form, projects: [...form.projects, p] });
    setProjectInput('');
  }

  function removeProject(p: string) {
    setForm({ ...form, projects: form.projects.filter((x) => x !== p) });
  }

  function addCert() {
    const cert: Certification = { id: generateId(), name: '', acquiredDate: '' };
    setForm({ ...form, certifications: [...form.certifications, cert] });
  }

  function updateCert(id: string, field: keyof Certification, value: string) {
    setForm({
      ...form,
      certifications: form.certifications.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
    });
  }

  function removeCert(id: string) {
    setForm({ ...form, certifications: form.certifications.filter((c) => c.id !== id) });
  }

  return (
    <div className="space-y-4">
      {/* 検索・フィルタ */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="名前・かな・スキルで検索"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={filterContract}
          onChange={(e) => setFilterContract(e.target.value as ContractType | '')}
        >
          <option value="">契約種別: 全て</option>
          {CONTRACT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as EmployeeStatus | '')}
        >
          <option value="">ステータス: 全て</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} /> 追加
        </button>
      </div>

      {/* テーブル */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">氏名</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">契約種別</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">ステータス</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">部署</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">入社日</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">スキル</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-400">データなし</td>
              </tr>
            ) : (
              filtered.map((emp) => (
                <tr
                  key={emp.id}
                  className="hover:bg-blue-50 cursor-pointer transition-colors"
                  onClick={() => setModalEmp(emp)}
                >
                  <td className="px-4 py-3 font-medium text-gray-800">{emp.name}<span className="text-xs text-gray-400 ml-2">{emp.nameKana}</span></td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CONTRACT_COLORS[emp.contractType]}`}>{emp.contractType}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[emp.status]}`}>{emp.status}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{emp.department}</td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(emp.joinDate)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {emp.skills.slice(0, 3).map((s) => (
                        <span key={s} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">{s}</span>
                      ))}
                      {emp.skills.length > 3 && <span className="text-gray-400 text-xs">+{emp.skills.length - 3}</span>}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 詳細モーダル */}
      {modalEmp && (
        <Modal title={modalEmp.name} onClose={() => setModalEmp(null)}>
          <div className="space-y-3 text-sm">
            <Row label="かな" value={modalEmp.nameKana} />
            <Row label="契約種別" value={<span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CONTRACT_COLORS[modalEmp.contractType]}`}>{modalEmp.contractType}</span>} />
            <Row label="ステータス" value={<span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[modalEmp.status]}`}>{modalEmp.status}</span>} />
            <Row label="部署" value={modalEmp.department} />
            <Row label="役職" value={modalEmp.position} />
            <Row label="入社日" value={formatDate(modalEmp.joinDate)} />
            <Row label="メール" value={modalEmp.email} />
            <Row label="電話" value={modalEmp.phone} />
            {modalEmp.skills.length > 0 && (
              <div>
                <p className="text-gray-500 mb-1">スキル</p>
                <div className="flex flex-wrap gap-1">
                  {modalEmp.skills.map((s) => <span key={s} className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs">{s}</span>)}
                </div>
              </div>
            )}
            {modalEmp.certifications.length > 0 && (
              <div>
                <p className="text-gray-500 mb-1">資格</p>
                {modalEmp.certifications.map((c) => (
                  <p key={c.id} className="text-gray-700">{c.name}（取得: {formatDate(c.acquiredDate)}{c.expiryDate ? ` / 有効期限: ${formatDate(c.expiryDate)}` : ''}）</p>
                ))}
              </div>
            )}
            {modalEmp.projects.length > 0 && (
              <div>
                <p className="text-gray-500 mb-1">担当プロジェクト</p>
                <div className="flex flex-wrap gap-1">
                  {modalEmp.projects.map((p) => <span key={p} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">{p}</span>)}
                </div>
              </div>
            )}
            {modalEmp.memo && <Row label="メモ" value={modalEmp.memo} />}
            <div className="flex gap-3 pt-2">
              <button onClick={() => { setModalEmp(null); openEdit(modalEmp); }} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">編集</button>
              <button onClick={() => deleteEmployee(modalEmp.id)} className="flex-1 py-2 bg-red-100 text-red-600 rounded-lg text-sm hover:bg-red-200">削除</button>
            </div>
          </div>
        </Modal>
      )}

      {/* 追加・編集フォームモーダル */}
      {showForm && (
        <Modal title={form.id ? '人員編集' : '人員追加'} onClose={() => setShowForm(false)} wide>
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <Field label="氏名 *">
                <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Field>
              <Field label="かな">
                <input className={inputCls} value={form.nameKana} onChange={(e) => setForm({ ...form, nameKana: e.target.value })} />
              </Field>
              <Field label="契約種別">
                <select className={inputCls} value={form.contractType} onChange={(e) => setForm({ ...form, contractType: e.target.value as ContractType })}>
                  {CONTRACT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="ステータス">
                <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as EmployeeStatus })}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="部署">
                <input className={inputCls} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
              </Field>
              <Field label="役職">
                <input className={inputCls} value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
              </Field>
              <Field label="入社日">
                <input type="date" className={inputCls} value={form.joinDate} onChange={(e) => setForm({ ...form, joinDate: e.target.value })} />
              </Field>
              <Field label="メール">
                <input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
              <Field label="電話">
                <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </Field>
            </div>

            {/* スキルタグ */}
            <Field label="スキル">
              <div className="flex gap-2">
                <input
                  className={inputCls + ' flex-1'}
                  placeholder="スキルを入力してEnter"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                />
                <button onClick={addSkill} className="px-3 py-1.5 bg-gray-100 rounded-lg text-xs hover:bg-gray-200">追加</button>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {form.skills.map((s) => (
                  <span key={s} className="flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs">
                    {s}
                    <button onClick={() => removeSkill(s)}><X size={10} /></button>
                  </span>
                ))}
              </div>
            </Field>

            {/* プロジェクト */}
            <Field label="担当プロジェクト">
              <div className="flex gap-2">
                <input
                  className={inputCls + ' flex-1'}
                  placeholder="プロジェクト名を入力してEnter"
                  value={projectInput}
                  onChange={(e) => setProjectInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addProject(); } }}
                />
                <button onClick={addProject} className="px-3 py-1.5 bg-gray-100 rounded-lg text-xs hover:bg-gray-200">追加</button>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {form.projects.map((p) => (
                  <span key={p} className="flex items-center gap-1 bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">
                    {p}
                    <button onClick={() => removeProject(p)}><X size={10} /></button>
                  </span>
                ))}
              </div>
            </Field>

            {/* 資格 */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-gray-600">資格</label>
                <button onClick={addCert} className="text-xs text-blue-600 hover:underline flex items-center gap-1"><Plus size={12} />追加</button>
              </div>
              {form.certifications.map((c) => (
                <div key={c.id} className="grid grid-cols-3 gap-2 mb-2 items-center">
                  <input className={inputCls} placeholder="資格名" value={c.name} onChange={(e) => updateCert(c.id, 'name', e.target.value)} />
                  <input type="date" className={inputCls} placeholder="取得日" value={c.acquiredDate} onChange={(e) => updateCert(c.id, 'acquiredDate', e.target.value)} />
                  <div className="flex gap-2">
                    <input type="date" className={inputCls + ' flex-1'} placeholder="有効期限" value={c.expiryDate ?? ''} onChange={(e) => updateCert(c.id, 'expiryDate', e.target.value)} />
                    <button onClick={() => removeCert(c.id)} className="text-red-400 hover:text-red-600"><X size={14} /></button>
                  </div>
                </div>
              ))}
            </div>

            <Field label="メモ">
              <textarea className={inputCls} rows={2} value={form.memo} onChange={(e) => setForm({ ...form, memo: e.target.value })} />
            </Field>

            <div className="flex gap-3 pt-2">
              <button onClick={saveEmployee} className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">保存</button>
              <button onClick={() => setShowForm(false)} className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200">キャンセル</button>
            </div>
          </div>
        </Modal>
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

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <span className="text-gray-400 w-24 shrink-0">{label}</span>
      <span className="text-gray-800">{value || '-'}</span>
    </div>
  );
}

function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className={`bg-white rounded-2xl shadow-xl w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} max-h-[90vh] flex flex-col`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

// Silence unused import warning
const _ChevronDown = ChevronDown;
void _ChevronDown;
