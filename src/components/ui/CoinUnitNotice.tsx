interface CoinUnitNoticeProps {
  className?: string;
}

const COIN_NOTICE_TEXT =
  '이 코인은 달러와 1:1로 패깅된 상태이고, 실제 서비스에서는 10,000을 곱해서 보여주게 됨.';

export default function CoinUnitNotice({ className = '' }: CoinUnitNoticeProps) {
  return (
    <div className={`rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 ${className}`}>
      <p className="text-xs leading-relaxed text-amber-900">{COIN_NOTICE_TEXT}</p>
    </div>
  );
}
