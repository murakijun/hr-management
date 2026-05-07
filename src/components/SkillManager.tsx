import { useState } from 'react';
import { Search, Award, Tag } from 'lucide-react';
import { AppData } from '../types';
import { formatDate } from '../utils/formatters';

interface Props {
  data: AppData;
}

export default function SkillManager({ data }: Props) {
  const [searchSkill, setSearchSkill] = useState('');
  const [activeSkill, setActiveSkill] = useState<string | null>(null);

  // 全スキル一覧（ユニーク）
  const allSkills = Array.from(
    new Set(data.employees.flatMap((e) => e.skills))
  ).sort();

  const filteredSkills = allSkills.filter((s) => !searchSkill || s.includes(searchSkill));

  // スキルで絞り込んだ人員
  const employeesWithSkill = activeSkill
    ? data.employees.filter((e) => e.skills.includes(activeSkill))
    : data.employees;

  // スキルごとの人数
  const skillCounts = Object.fromEntries(
    allSkills.map((s) => [s, data.employees.filter((e) => e.skills.includes(s)).length])
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* スキル一覧パネル */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <Tag size={16} className="text-blue-500" />
            <h2 className="font-medium text-gray-700">スキル一覧</h2>
          </div>
          <div className="relative mb-3">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="スキルで検索"
              value={searchSkill}
              onChange={(e) => setSearchSkill(e.target.value)}
            />
          </div>
          <div className="space-y-1 max-h-96 overflow-y-auto">
            <button
              onClick={() => setActiveSkill(null)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${activeSkill === null ? 'bg-blue-600 text-white' : 'hover:bg-gray-50 text-gray-700'}`}
            >
              全員表示 <span className="text-xs opacity-70">({data.employees.length}名)</span>
            </button>
            {filteredSkills.map((s) => (
              <button
                key={s}
                onClick={() => setActiveSkill(s)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex justify-between items-center ${activeSkill === s ? 'bg-blue-600 text-white' : 'hover:bg-gray-50 text-gray-700'}`}
              >
                <span>{s}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeSkill === s ? 'bg-blue-500' : 'bg-gray-100 text-gray-500'}`}>{skillCounts[s]}</span>
              </button>
            ))}
            {filteredSkills.length === 0 && <p className="text-sm text-gray-400 text-center py-4">スキルなし</p>}
          </div>
        </div>

        {/* 人員一覧（スキルフィルタ適用） */}
        <div className="md:col-span-2 space-y-3">
          <h2 className="font-medium text-gray-700 flex items-center gap-2">
            {activeSkill ? (
              <><span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-sm">{activeSkill}</span> を持つ人員</>
            ) : '全人員のスキル・資格'}
            <span className="text-sm text-gray-400">({employeesWithSkill.length}名)</span>
          </h2>

          {employeesWithSkill.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-8 text-center text-gray-400">該当する人員なし</div>
          ) : (
            employeesWithSkill.map((emp) => (
              <div key={emp.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-gray-800">{emp.name}</p>
                    <p className="text-xs text-gray-400">{emp.department} / {emp.position || '役職未設定'}</p>
                  </div>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{emp.contractType}</span>
                </div>

                {/* スキルタグ */}
                {emp.skills.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-gray-400 mb-1">スキル</p>
                    <div className="flex flex-wrap gap-1">
                      {emp.skills.map((s) => (
                        <span
                          key={s}
                          onClick={() => setActiveSkill(s)}
                          className={`px-2 py-0.5 rounded text-xs cursor-pointer transition-colors ${
                            s === activeSkill ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                          }`}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* 資格 */}
                {emp.certifications.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-gray-400 mb-1 flex items-center gap-1"><Award size={11} />資格</p>
                    <div className="space-y-1">
                      {emp.certifications.map((c) => (
                        <div key={c.id} className="text-xs text-gray-700 flex items-center gap-2">
                          <span className="font-medium">{c.name}</span>
                          <span className="text-gray-400">取得: {formatDate(c.acquiredDate)}</span>
                          {c.expiryDate && (
                            <span className={`${new Date(c.expiryDate) < new Date() ? 'text-red-500' : 'text-gray-400'}`}>
                              期限: {formatDate(c.expiryDate)}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* プロジェクト */}
                {emp.projects.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-400 mb-1">担当プロジェクト</p>
                    <div className="flex flex-wrap gap-1">
                      {emp.projects.map((p) => (
                        <span key={p} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">{p}</span>
                      ))}
                    </div>
                  </div>
                )}

                {emp.skills.length === 0 && emp.certifications.length === 0 && emp.projects.length === 0 && (
                  <p className="text-xs text-gray-400">スキル・資格・プロジェクト未登録</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
