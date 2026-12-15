import { useState } from 'react';
import { Volume2, Turtle } from 'lucide-react';
import { speak } from '../lib/speech';
import type { LangCode } from '../types/learning';

interface AudioButtonProps {
  text: string;
  lang: LangCode;
  label?: string;
  showSlow?: boolean;
  size?: 'sm' | 'md';
  variant?: 'default' | 'indigo' | 'jade';
  className?: string;
}

export function AudioButton({
  text,
  lang,
  label,
  showSlow = false,
  size = 'sm',
  variant = 'default',
  className = '',
}: AudioButtonProps) {
  const [speakingMode, setSpeakingMode] = useState<'normal' | 'slow' | null>(null);

  const handlePlay = (mode: 'normal' | 'slow') => {
    setSpeakingMode(mode);
    speak(text, lang, mode === 'slow' ? 0.65 : 0.96, () => {
      setSpeakingMode(null);
    });
  };

  const baseTone =
    variant === 'indigo'
      ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)] hover:brightness-95'
      : variant === 'jade'
        ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)] hover:brightness-95'
        : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)]';

  const pad = size === 'sm' ? 'h-9 px-2.5 text-xs gap-1.5' : 'h-10 px-3.5 text-sm gap-2';

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handlePlay('normal');
        }}
        title={`Nghe phát âm chuẩn (${lang === 'en' ? 'Tiếng Anh' : lang === 'ja' ? 'Tiếng Nhật' : 'Tiếng Việt'})`}
        aria-label={label ? `Nghe ${label}` : `Nghe phát âm ${text}`}
        className={`kb-press inline-flex items-center justify-center rounded-[var(--radius-control)] border font-medium cursor-pointer select-none ${baseTone} ${pad} ${
          speakingMode === 'normal' ? 'ring-2 ring-[var(--rule-focus)]' : ''
        }`}
      >
        <Volume2 className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} strokeWidth={1.85} />
        {label && <span>{label}</span>}
      </button>

      {showSlow && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handlePlay('slow');
          }}
          title="Nghe tốc độ chậm (0.65x) để nghe rõ từng âm"
          aria-label="Nghe chậm 0.65x"
          className={`kb-press inline-flex items-center justify-center rounded-[var(--radius-control)] border font-medium cursor-pointer select-none bg-[var(--paper-surface)] text-[var(--ink-tertiary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)] ${
            size === 'sm' ? 'h-9 px-2 text-xs gap-1' : 'h-10 px-2.5 text-xs gap-1.5'
          } ${speakingMode === 'slow' ? 'ring-2 ring-[var(--rule-focus)] text-[var(--indigo-seal)]' : ''}`}
        >
          <Turtle className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span className="tabular-nums">0.65x</span>
        </button>
      )}
    </span>
  );
}
