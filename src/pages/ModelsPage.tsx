import { useState, useEffect, useCallback } from 'react';
import { getModels, getModel, createModel, updateModel, deleteModel } from '../api/models.api';
import type { AIModel, CreateAIModelRequest } from '../types/model.types';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import HoverTooltipText from '../components/ui/HoverTooltipText';
import CoinUnitNotice from '../components/ui/CoinUnitNotice';
import { StatusBadge } from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const MODEL_NAME_REGEX = /^[a-z0-9.\-]+$/;

const TOKEN_TOOLTIP_TEXT = '토큰(Token)은 AI 모델이 텍스트를 처리하는 기본 단위입니다. 영어 기준 약 4글자, 한글 약 1~2글자에 해당합니다.';
const COIN_TOOLTIP_TEXT = '이 코인은 달러와 1:1로 패깅된 상태이고, 실제 서비스에서는 10,000을 곱해서 보여집니다.';

interface ModelFormState {
  modelName: string;
  displayName: string;
  inputPricePerToken: string;
  outputPricePerToken: string;
  markupRate: string; // 퍼센트 단위 (예: "20" = 20%)
  isActive: boolean;
}

const defaultForm: ModelFormState = {
  modelName: '',
  displayName: '',
  inputPricePerToken: '',
  outputPricePerToken: '',
  markupRate: '0',
  isActive: true,
};

export default function ModelsPage() {
  const [models, setModels] = useState<AIModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AIModel | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [form, setForm] = useState<ModelFormState>(defaultForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AIModel | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchModels = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getModels();
      setModels(result);
    } catch {
      setError('모델 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchModels(); }, [fetchModels]);

  const openCreate = () => {
    setEditTarget(null);
    setForm(defaultForm);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = async (model: AIModel) => {
    setEditTarget(model);
    setFormError(null);
    setEditLoading(true);
    setModalOpen(true);
    try {
      const detail = await getModel(model.modelId);
      setForm({
        modelName: detail.modelName,
        displayName: detail.displayName,
        inputPricePerToken: String(detail.inputPricePerToken),
        outputPricePerToken: String(detail.outputPricePerToken),
        markupRate: String(Math.round(detail.modelMarkupRate * 10000) / 100), // 0.2 → 20.00
        isActive: detail.isActive,
      });
    } catch {
      setFormError('모델 정보를 불러오지 못했습니다.');
    } finally {
      setEditLoading(false);
    }
  };

  const validate = (): boolean => {
    if (!MODEL_NAME_REGEX.test(form.modelName)) {
      setFormError('모델 ID는 소문자, 숫자, 점(.), 하이픈(-)만 사용 가능합니다.');
      return false;
    }
    if (!form.displayName.trim()) {
      setFormError('표시 이름을 입력해주세요.');
      return false;
    }
    if (isNaN(Number(form.inputPricePerToken)) || Number(form.inputPricePerToken) < 0) {
      setFormError('입력 가격은 0 이상의 숫자여야 합니다.');
      return false;
    }
    if (isNaN(Number(form.outputPricePerToken)) || Number(form.outputPricePerToken) < 0) {
      setFormError('출력 가격은 0 이상의 숫자여야 합니다.');
      return false;
    }
    if (isNaN(Number(form.markupRate)) || Number(form.markupRate) < 0) {
      setFormError('수수료 비율은 0 이상의 숫자여야 합니다.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    setFormError(null);
    const request: CreateAIModelRequest = {
      modelName: form.modelName,
      displayName: form.displayName,
      inputPricePerToken: Number(form.inputPricePerToken),
      outputPricePerToken: Number(form.outputPricePerToken),
      modelMarkupRate: Number(form.markupRate) / 100, // % → 소수
      isActive: form.isActive,
    };
    try {
      if (editTarget) {
        await updateModel(editTarget.modelId, request);
      } else {
        await createModel(request);
      }
      setModalOpen(false);
      await fetchModels();
    } catch {
      setFormError('저장에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await deleteModel(deleteTarget.modelId);
      setDeleteTarget(null);
      await fetchModels();
    } catch {
      // ignore
    } finally {
      setDeleteLoading(false);
    }
  };

  // 최종 가격 미리보기 계산
  const rawInput = Number(form.inputPricePerToken) || 0;
  const rawOutput = Number(form.outputPricePerToken) || 0;
  const markup = Number(form.markupRate) || 0;
  const finalInput = rawInput * (1 + markup / 100);
  const finalOutput = rawOutput * (1 + markup / 100);

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI 모델 관리</h1>
          <p className="text-sm text-gray-400 mt-0.5">등록된 AI 모델 목록 및 가격 관리</p>
          <p className="text-xs text-gray-600 font-medium mt-1">
            표시된 코인 가격은 원가에 수수료를 더한 최종 소비자 가격입니다.{' '}
            <span className="text-gray-400 font-normal">(소비자 가격 = 원가 + 원가 × 수수료%) · 수수료 비율은 모델 수정에서 변경할 수 있습니다.</span>
          </p>
        </div>
        <Button onClick={openCreate}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          모델 등록
        </Button>
      </div>

      {/* Model Grid */}
      {loading ? (
        <LoadingSpinner className="h-48" />
      ) : error ? (
        <div className="text-center py-12 text-gray-400 bg-white rounded-2xl border border-gray-100">
          <p className="text-sm">{error}</p>
        </div>
      ) : models.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-4">
            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
            </svg>
          </div>
          <p className="text-sm text-gray-500 mb-3">등록된 모델이 없습니다</p>
          <button
            onClick={openCreate}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            첫 번째 모델 등록하기 →
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">모델</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">상태</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <HoverTooltipText text="코인" tooltip={COIN_TOOLTIP_TEXT} align="left" />/1m입력<HoverTooltipText text="TOKEN" tooltip={TOKEN_TOOLTIP_TEXT} align="left" />
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <HoverTooltipText text="코인" tooltip={COIN_TOOLTIP_TEXT} align="left" />/1m출력<HoverTooltipText text="TOKEN" tooltip={TOKEN_TOOLTIP_TEXT} align="left" />
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">수수료 비율</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">액션</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {models.map((m) => (
                  <tr key={m.modelId} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100 flex items-center justify-center">
                          <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{m.displayName}</p>
                          <code className="text-xs text-gray-400 font-mono">{m.modelName}</code>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge isActive={m.isActive} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span className="text-sm font-medium text-gray-900">{m.inputPricePerToken.toLocaleString()}</span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span className="text-sm font-medium text-gray-900">{m.outputPricePerToken.toLocaleString()}</span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span className="text-sm font-medium text-gray-900">{(m.modelMarkupRate * 100).toFixed(1)}%</span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(m)}
                          className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-colors font-medium"
                        >
                          수정
                        </button>
                        <button
                          onClick={() => setDeleteTarget(m)}
                          className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-red-300 hover:text-red-600 hover:bg-red-50 transition-colors font-medium"
                        >
                          삭제
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? '모델 수정' : '새 모델 등록'} size="lg">
        {editLoading ? (
          <LoadingSpinner className="h-48" />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">모델 ID</label>
                <input
                  type="text"
                  value={form.modelName}
                  onChange={(e) => setForm((f) => ({ ...f, modelName: e.target.value }))}
                  disabled={!!editTarget}
                  placeholder="gpt-4o-mini"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-400 font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">표시 이름</label>
                <input
                  type="text"
                  value={form.displayName}
                  onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
                  placeholder="GPT-4o Mini"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* 수수료 비율 */}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">수수료 비율 (%)</label>
              <div className="relative">
                <input
                  type="number"
                  value={form.markupRate}
                  onChange={(e) => setForm((f) => ({ ...f, markupRate: e.target.value }))}
                  placeholder="0"
                  min="0"
                  step="0.01"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 pr-8"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400">%</span>
              </div>
            </div>

            {/* 원가 입력 + 인라인 최종가 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">입력 원가 ($) / 1m token</label>
                <input
                  type="number"
                  value={form.inputPricePerToken}
                  onChange={(e) => setForm((f) => ({ ...f, inputPricePerToken: e.target.value }))}
                  placeholder="0"
                  min="0"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-xs text-indigo-600 mt-1.5 font-medium">
                  → 최종 {finalInput.toLocaleString(undefined, { maximumFractionDigits: 6 })} 코인
                </p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">출력 원가 ($) / 1m token</label>
                <input
                  type="number"
                  value={form.outputPricePerToken}
                  onChange={(e) => setForm((f) => ({ ...f, outputPricePerToken: e.target.value }))}
                  placeholder="0"
                  min="0"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-xs text-indigo-600 mt-1.5 font-medium">
                  → 최종 {finalOutput.toLocaleString(undefined, { maximumFractionDigits: 6 })} 코인
                </p>
              </div>
            </div>

            {/* 가격 산정 공식 + 코인 단위 안내 */}
            <div className="rounded-xl border border-blue-100 bg-blue-50 px-3.5 py-3 space-y-1">
              <p className="text-xs font-semibold text-blue-700">💡 가격 산정 방식</p>
              <p className="text-xs text-blue-600">소비자 가격 = 원가 + (원가 × 수수료%)　　예) 원가 1,000 · 수수료 20% → 최종 1,200</p>
            </div>
            <CoinUnitNotice />

            {/* 활성 상태 */}
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
              <button
                onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${form.isActive ? 'bg-indigo-600' : 'bg-gray-300'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${form.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
              <div>
                <p className="text-sm font-medium text-gray-700">{form.isActive ? '활성 상태' : '비활성 상태'}</p>
                <p className="text-xs text-gray-400">{form.isActive ? '사용자가 이 모델을 사용할 수 있습니다' : '사용자에게 노출되지 않습니다'}</p>
              </div>
            </div>

            {formError && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01" />
                </svg>
                {formError}
              </div>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={submitting}>취소</Button>
              <Button onClick={handleSubmit} disabled={submitting}>{submitting ? '저장 중...' : '저장'}</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="모델 삭제"
        message={`"${deleteTarget?.displayName}" 모델을 삭제합니다. 삭제된 모델은 복구할 수 없습니다.`}
        confirmLabel="삭제"
        isLoading={deleteLoading}
      />
    </div>
  );
}
