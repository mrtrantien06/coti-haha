import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Eye, EyeOff, Trash2, Undo2 } from 'lucide-react';

export interface KanaCanvasProps {
  guideChar: string;
  showGuide?: boolean;
  size?: number;
}

interface StrokePoint {
  x: number;
  y: number;
}

type Stroke = StrokePoint[];

function resolveInkColor(): string {
  if (typeof window === 'undefined') return '#111827';
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue('--ink-primary')
    .trim();
  return value || '#111827';
}

export function KanaCanvas({
  guideChar,
  showGuide = true,
  size = 224,
}: KanaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const activeStrokeRef = useRef<Stroke | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

  const [strokeCount, setStrokeCount] = useState(0);
  const [guideVisible, setGuideVisible] = useState(showGuide);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    setGuideVisible(showGuide);
  }, [showGuide]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetWidth = Math.round(size * dpr);
    const targetHeight = Math.round(size * dpr);

    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const inkColor = resolveInkColor();
    const brushWidth = Math.max(5, Math.round(size * 0.036));

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = inkColor;
    ctx.fillStyle = inkColor;
    ctx.lineWidth = brushWidth;

    const allStrokes: Stroke[] = activeStrokeRef.current
      ? [...strokesRef.current, activeStrokeRef.current]
      : strokesRef.current;

    for (const stroke of allStrokes) {
      if (stroke.length === 0) continue;

      if (stroke.length === 1) {
        ctx.beginPath();
        ctx.arc(stroke[0].x, stroke[0].y, brushWidth / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);

      if (stroke.length === 2) {
        ctx.lineTo(stroke[1].x, stroke[1].y);
      } else {
        for (let i = 1; i < stroke.length - 1; i++) {
          const midX = (stroke[i].x + stroke[i + 1].x) / 2;
          const midY = (stroke[i].y + stroke[i + 1].y) / 2;
          ctx.quadraticCurveTo(stroke[i].x, stroke[i].y, midX, midY);
        }
        const last = stroke[stroke.length - 1];
        ctx.lineTo(last.x, last.y);
      }

      ctx.stroke();
    }
  }, [size]);

  // Clear ink cleanly whenever the learner selects a new character
  useEffect(() => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    activePointerIdRef.current = null;
    setStrokeCount(0);
    setIsDrawing(false);
    redraw();
  }, [guideChar, redraw]);

  // Re-render strokes if theme switches between light/dark so ink color updates
  useEffect(() => {
    redraw();
    if (typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(() => {
      redraw();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, [redraw]);

  const getLogicalPoint = (e: ReactPointerEvent<HTMLCanvasElement>): StrokePoint => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? size / rect.width : 1;
    const scaleY = rect.height > 0 ? size / rect.height : 1;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerIdRef.current = e.pointerId;
    const pt = getLogicalPoint(e);
    activeStrokeRef.current = [pt];
    setIsDrawing(true);
    redraw();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId || !activeStrokeRef.current) return;
    e.preventDefault();
    const pt = getLogicalPoint(e);
    const current = activeStrokeRef.current;
    const prev = current[current.length - 1];
    // Skip micro-jitter points under 1.2px for cleaner curves
    if (prev && Math.hypot(pt.x - prev.x, pt.y - prev.y) < 1.2) return;
    current.push(pt);
    redraw();
  };

  const finishStroke = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (activeStrokeRef.current && activeStrokeRef.current.length > 0) {
      strokesRef.current = [...strokesRef.current, activeStrokeRef.current];
      setStrokeCount(strokesRef.current.length);
    }
    activeStrokeRef.current = null;
    activePointerIdRef.current = null;
    setIsDrawing(false);
    redraw();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    redraw();
  };

  const handleClear = () => {
    if (strokesRef.current.length === 0 && !activeStrokeRef.current) return;
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    redraw();
  };

  // Scale guide glyph cleanly whether it is 1 Kana/Kanji or a 2-char Yōon combo
  const charLength = Array.from(guideChar).length;
  const guideFontSize =
    charLength > 1 ? Math.round(size * 0.44) : Math.round(size * 0.68);

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div
        className="relative rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] overflow-hidden select-none w-full"
        style={{ maxWidth: `${size}px`, aspectRatio: '1 / 1' }}
      >
        {/* Genkō yōshi 4-quadrant dashed practice grid */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <rect
            x="4"
            y="4"
            width="92"
            height="92"
            fill="none"
            stroke="var(--rule-subtle)"
            strokeWidth="0.7"
          />
          <line
            x1="50"
            y1="4"
            x2="50"
            y2="96"
            stroke="var(--rule-strong)"
            strokeWidth="0.65"
            strokeDasharray="2.5 2.5"
          />
          <line
            x1="4"
            y1="50"
            x2="96"
            y2="50"
            stroke="var(--rule-strong)"
            strokeWidth="0.65"
            strokeDasharray="2.5 2.5"
          />
        </svg>

        {/* Faint trace guide glyph */}
        {guideVisible && (
          <div
            aria-hidden="true"
            className="font-jp absolute inset-0 flex items-center justify-center pointer-events-none select-none leading-none font-normal"
            style={{
              fontSize: `${guideFontSize}px`,
              color: 'var(--jp-jade)',
              opacity: 0.16,
            }}
          >
            {guideChar}
          </div>
        )}

        {/* Interactive pointer-capture ink canvas */}
        <canvas
          ref={canvasRef}
          aria-label={`Ô tập viết chữ ${guideChar}`}
          role="img"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          onLostPointerCapture={finishStroke}
          style={{ touchAction: 'none' }}
          className={`relative z-10 block w-full h-full ${
            isDrawing ? 'cursor-grabbing' : 'cursor-crosshair'
          }`}
        />

        {/* Quiet empty-state cue before first stroke */}
        {strokeCount === 0 && !isDrawing && (
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute bottom-2 inset-x-0 text-center text-[11px] font-medium text-[var(--ink-muted)]"
          >
            Tô theo nét mẫu bằng chuột hoặc tay
          </span>
        )}
      </div>

      {/* Controls row */}
      <div className="flex flex-wrap items-center justify-center gap-2 w-full">
        <button
          type="button"
          onClick={() => setGuideVisible((v) => !v)}
          className={`kb-press h-9 px-3 rounded-[var(--radius-control)] border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer select-none ${
            guideVisible
              ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
              : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)]'
          }`}
        >
          {guideVisible ? (
            <Eye className="w-3.5 h-3.5" strokeWidth={1.8} />
          ) : (
            <EyeOff className="w-3.5 h-3.5" strokeWidth={1.8} />
          )}
          <span>{guideVisible ? 'Ẩn nét mẫu' : 'Hiện nét mẫu'}</span>
        </button>

        <button
          type="button"
          onClick={handleUndo}
          disabled={strokeCount === 0}
          aria-label="Hoàn tác nét vừa vẽ"
          className="kb-press h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 cursor-pointer select-none"
        >
          <Undo2 className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>Hoàn tác</span>
        </button>

        <button
          type="button"
          onClick={handleClear}
          disabled={strokeCount === 0}
          aria-label="Xóa toàn bộ nét đã vẽ"
          className="kb-press h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 cursor-pointer select-none"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>Xóa</span>
        </button>
      </div>

      <p className="text-xs text-[var(--ink-tertiary)] tabular-nums">
        {strokeCount === 0
          ? 'Chưa có nét nào'
          : `Đã vẽ ${strokeCount} nét`}
      </p>
    </div>
  );
}
