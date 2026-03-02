interface HoverTooltipTextProps {
  text: string;
  tooltip: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

const alignClasses: Record<NonNullable<HoverTooltipTextProps['align']>, string> = {
  left: 'left-0',
  center: 'left-1/2 -translate-x-1/2',
  right: 'right-0',
};

export default function HoverTooltipText({
  text,
  tooltip,
  align = 'center',
  className = '',
}: HoverTooltipTextProps) {
  return (
    <span className={`relative inline-flex items-center group ${className}`}>
      <span className="cursor-help underline decoration-dotted underline-offset-2 normal-case">
        {text}
      </span>
      <span
        className={`pointer-events-none absolute top-full z-40 mt-2 w-72 rounded-lg bg-slate-900 px-3 py-2 text-[11px] font-medium leading-relaxed text-white shadow-xl opacity-0 transition-opacity duration-150 group-hover:opacity-100 normal-case whitespace-normal text-left ${alignClasses[align]}`}
      >
        {tooltip}
      </span>
    </span>
  );
}
