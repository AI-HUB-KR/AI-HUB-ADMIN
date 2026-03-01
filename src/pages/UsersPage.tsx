import { useState, useEffect, useCallback } from 'react';
import { getAdminUsers, updateUserRole, updateUserWallet } from '../api/admin.api';
import type { UserListItem, UserRole, CoinType } from '../types/user.types';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { RoleBadge } from '../components/ui/Badge';
import CoinUnitNotice from '../components/ui/CoinUnitNotice';
import HoverTooltipText from '../components/ui/HoverTooltipText';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const COIN_TOOLTIP_TEXT = '이 코인은 달러와 1:1로 패깅된 상태이고, 실제 서비스에서는 10,000을 곱해서 보여주게 됨.';

function Avatar({ name }: { name: string }) {
  const colors = [
    'from-indigo-400 to-violet-500',
    'from-emerald-400 to-teal-500',
    'from-amber-400 to-orange-500',
    'from-pink-400 to-rose-500',
    'from-sky-400 to-blue-500',
  ];
  const idx = name.charCodeAt(0) % colors.length;
  return (
    <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${colors[idx]} flex items-center justify-center shrink-0`}>
      <span className="text-white font-semibold text-xs">{name.charAt(0).toUpperCase()}</span>
    </div>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [roleModal, setRoleModal] = useState<{ open: boolean; user: UserListItem | null }>({ open: false, user: null });
  const [selectedRole, setSelectedRole] = useState<UserRole>('ROLE_USER');
  const [roleLoading, setRoleLoading] = useState(false);

  const [walletModal, setWalletModal] = useState<{ open: boolean; user: UserListItem | null }>({ open: false, user: null });
  const [coinType, setCoinType] = useState<CoinType>('PAID');
  const [amount, setAmount] = useState('');
  const [walletLoading, setWalletLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminUsers();
      setUsers(result);
    } catch {
      setError('사용자 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const filtered = users.filter((u) =>
    u.name.includes(search) || u.email.includes(search)
  );

  const openRoleModal = (user: UserListItem) => {
    setRoleModal({ open: true, user });
    setSelectedRole(user.role);
    setActionError(null);
  };

  const openWalletModal = (user: UserListItem) => {
    setWalletModal({ open: true, user });
    setCoinType('PAID');
    setAmount('');
    setActionError(null);
  };

  const handleRoleChange = async () => {
    if (!roleModal.user) return;
    setRoleLoading(true);
    setActionError(null);
    try {
      await updateUserRole({ userId: roleModal.user.userId, role: selectedRole });
      setRoleModal({ open: false, user: null });
      await fetchUsers();
    } catch {
      setActionError('역할 변경에 실패했습니다.');
    } finally {
      setRoleLoading(false);
    }
  };

  const handleWalletUpdate = async () => {
    if (!walletModal.user) return;
    const amountNum = parseInt(amount, 10);
    if (isNaN(amountNum)) {
      setActionError('유효한 숫자를 입력해주세요.');
      return;
    }
    setWalletLoading(true);
    setActionError(null);
    try {
      await updateUserWallet({ userId: walletModal.user.userId, coinType, amount: amountNum });
      setWalletModal({ open: false, user: null });
      await fetchUsers();
    } catch {
      setActionError('코인 수정에 실패했습니다.');
    } finally {
      setWalletLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">사용자 관리</h1>
          <p className="text-sm text-gray-400 mt-0.5">전체 사용자 목록 및 권한 관리</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="이름 또는 이메일 검색..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 w-56"
            />
          </div>
          <button
            onClick={fetchUsers}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors border border-gray-200 bg-white"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* Stats bar */}
      {!loading && !error && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: '전체 사용자', value: users.length, color: 'text-gray-900' },
            { label: '관리자', value: users.filter(u => u.role === 'ROLE_ADMIN').length, color: 'text-indigo-600' },
            { label: '일반 사용자', value: users.filter(u => u.role === 'ROLE_USER').length, color: 'text-gray-600' },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 px-4 py-3 shadow-sm">
              <p className={`text-xl font-bold ${s.color}`}>{s.value.toLocaleString()}</p>
              <p className="text-xs text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <LoadingSpinner className="h-48" />
        ) : error ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-sm">{error}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">사용자</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">역할</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    유상{' '}
                    <HoverTooltipText text="코인" tooltip={COIN_TOOLTIP_TEXT} align="right" />
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    프로모션{' '}
                    <HoverTooltipText text="코인" tooltip={COIN_TOOLTIP_TEXT} align="right" />
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">액션</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-gray-400">검색 결과가 없습니다.</td>
                  </tr>
                ) : (
                  filtered.map((u) => (
                    <tr key={u.userId} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.name} />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{u.name}</p>
                            <p className="text-xs text-gray-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="text-sm font-medium text-gray-900">{u.paidCoin.toLocaleString()}</span>
                        <span className="text-xs text-gray-400 ml-1">코인</span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="text-sm font-medium text-gray-900">{u.promotionCoin.toLocaleString()}</span>
                        <span className="text-xs text-gray-400 ml-1">코인</span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openRoleModal(u)}
                            className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-colors font-medium"
                          >
                            역할 변경
                          </button>
                          <button
                            onClick={() => openWalletModal(u)}
                            className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-amber-300 hover:text-amber-600 hover:bg-amber-50 transition-colors font-medium"
                          >
                            코인 수정
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Role Modal */}
      <Modal isOpen={roleModal.open} onClose={() => setRoleModal({ open: false, user: null })} title="역할 변경">
        <div className="space-y-4">
          {roleModal.user && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Avatar name={roleModal.user.name} />
              <div>
                <p className="text-sm font-medium text-gray-900">{roleModal.user.name}</p>
                <p className="text-xs text-gray-400">{roleModal.user.email}</p>
              </div>
            </div>
          )}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">역할 선택</label>
            <div className="grid grid-cols-2 gap-2">
              {(['ROLE_USER', 'ROLE_ADMIN'] as const).map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`py-2.5 px-4 rounded-xl border text-sm font-medium transition-all ${
                    selectedRole === role
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {role === 'ROLE_ADMIN' ? '🛡️ 관리자' : '👤 일반 사용자'}
                </button>
              ))}
            </div>
          </div>
          {actionError && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{actionError}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setRoleModal({ open: false, user: null })} disabled={roleLoading}>취소</Button>
            <Button onClick={handleRoleChange} disabled={roleLoading}>{roleLoading ? '변경 중...' : '변경 적용'}</Button>
          </div>
        </div>
      </Modal>

      {/* Wallet Modal */}
      <Modal isOpen={walletModal.open} onClose={() => setWalletModal({ open: false, user: null })} title="코인 수정">
        <div className="space-y-4">
          {walletModal.user && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Avatar name={walletModal.user.name} />
              <div>
                <p className="text-sm font-medium text-gray-900">{walletModal.user.name}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-xs text-gray-400">유상: <span className="font-medium text-gray-600">{walletModal.user.paidCoin.toLocaleString()}</span></span>
                  <span className="text-xs text-gray-400">프로모션: <span className="font-medium text-gray-600">{walletModal.user.promotionCoin.toLocaleString()}</span></span>
                </div>
              </div>
            </div>
          )}
          <CoinUnitNotice />
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">코인 종류</label>
            <div className="grid grid-cols-2 gap-2">
              {(['PAID', 'PROMOTION'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setCoinType(type)}
                  className={`py-2.5 px-4 rounded-xl border text-sm font-medium transition-all ${
                    coinType === type
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {type === 'PAID' ? '💰 유상 코인' : '🎁 프로모션 코인'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">변경량</label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="양수: 지급 / 음수: 차감"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">예: 1000 (지급) 또는 -500 (차감)</p>
          </div>
          {actionError && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{actionError}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setWalletModal({ open: false, user: null })} disabled={walletLoading}>취소</Button>
            <Button onClick={handleWalletUpdate} disabled={walletLoading}>{walletLoading ? '수정 중...' : '수정 적용'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
