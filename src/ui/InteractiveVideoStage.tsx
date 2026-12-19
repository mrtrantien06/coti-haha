import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Captions,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Maximize2,
  Minimize2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { SceneArtInfo } from '../course/sceneArt';
import {
  formatVideoTime,
  type VideoBeat,
  type VideoScene,
  type VideoTimeline,
} from '../course/videoLessonScript';
import {
  playBeatPop,
  playCorrectChime,
  playStampSound,
  playTickSound,
  playWrongThud,
  unlockSoundFx,
} from '../lib/soundFx';
import { setSpeechRate, speak, stopSpeaking } from '../lib/speech';
import type { LangCode } from '../types/learning';
import { BlockView } from './Blocks';
import { Audio, isCjkLang } from './primitives';

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2] as const;
const EQ_BARS = [0.35, 0.72, 0.48, 0.95, 0.62, 1.0, 0.54, 0.85, 0.42, 0.78, 0.6, 0.9];
const INK_PETALS = [
  { x: -118, y: -56, r: -28, c: '#c63626' },
  { x: -74, y: -88, r: 18, c: '#166a48' },
  { x: -24, y: -96, r: -14, c: '#b87a24' },
  { x: 34, y: -92, r: 22, c: '#1b568c' },
  { x: 86, y: -74, r: -34, c: '#c63626' },
  { x: 122, y: -42, r: 16, c: '#166a48' },
  { x: -102, y: 12, r: 40, c: '#b87a24' },
  { x: 108, y: 18, r: -22, c: '#1b568c' },
];

interface InteractiveVideoStageProps {
  timeline: VideoTimeline;
  sceneIndex: number;
  sceneArt: SceneArtInfo;
  lessonTrack: string;
  slideAnswers: Record<string, number>;
  onSelectAnswer: (drillId: string, optionIdx: number) => void;
  onSelectScene: (index: number) => void;
  onFinishLesson: () => void;
  romajiWeanSlot?: React.ReactNode;
  scoreBadgeSlot?: React.ReactNode;
  fullscreenTargetRef?: React.RefObject<HTMLElement | null>;
}

/** Animated hand-drawn Cinnabar SVG strikethrough for short phrases, crisp CSS multi-line strike for long sentences. */
function RedPenStrike({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const isLong = text.length > 38;
  return (
    <span className={`iv-strike-word${isLong ? ' iv-strike-word--multi' : ''}`}>
      <span className="iv-strike-word__inner">
        <span className="iv-strike-word__text">{text}</span>
        {!isLong && (
          <svg
            className="iv-strike-svg"
            viewBox="0 0 220 34"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.path
              d="M 2 20 Q 58 14, 112 18 T 218 15"
              fill="none"
              stroke="var(--red)"
              strokeWidth="3.2"
              strokeLinecap="round"
              initial={reduce ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1], delay: 0.14 }}
            />
          </svg>
        )}
      </span>
      <motion.span
        className="iv-strike-x"
        aria-hidden="true"
        initial={reduce ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0, rotate: -18 }}
        animate={{ scale: 1, opacity: 1, rotate: -6 }}
        transition={{ type: 'spring', stiffness: 420, damping: 22, delay: 0.36 }}
      >
        ✕
      </motion.span>
    </span>
  );
}

/** Circular 5-second countdown indicator for interactive question pauses. */
function CountdownBadge({ secondsLeft, maxSeconds }: { secondsLeft: number; maxSeconds: number }) {
  const ratio = Math.max(0, Math.min(1, secondsLeft / maxSeconds));
  const r = 13;
  const c = 2 * Math.PI * r;
  return (
    <div className="iv-countdown" role="timer" aria-live="polite">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <circle cx="17" cy="17" r={r} fill="none" stroke="var(--rule-strong)" strokeWidth="2.5" />
        <circle
          cx="17"
          cy="17"
          r={r}
          fill="none"
          stroke={secondsLeft <= 2 ? 'var(--red)' : 'var(--cobalt)'}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - ratio)}
          transform="rotate(-90 17 17)"
          style={{ transition: 'stroke-dashoffset 220ms linear, stroke 180ms ease' }}
        />
        <text
          x="17"
          y="21"
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill={secondsLeft <= 2 ? 'var(--red)' : 'var(--ink)'}
        >
          {secondsLeft}
        </text>
      </svg>
      <span>{secondsLeft > 0 ? 'Chọn câu đúng!' : 'Bấm đáp án bất kỳ!'}</span>
    </div>
  );
}

/** Tasteful Stone-Paper editorial celebration overlay (Lacquer Seal + ink petals). */
function StampCelebration({ label, sub }: { label: string; sub: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="iv-celebration"
      role="status"
      aria-live="polite"
      initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -6 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      {!reduce && (
        <div className="iv-petals" aria-hidden="true">
          {INK_PETALS.map((p, i) => (
            <motion.span
              key={i}
              className="iv-petal"
              style={{ background: p.c }}
              initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
              animate={{ x: p.x, y: p.y, scale: [0.4, 1.15, 0.85], opacity: [1, 1, 0], rotate: p.r }}
              transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: i * 0.025 }}
            />
          ))}
        </div>
      )}
      <motion.div
        className="iv-stamp-seal"
        initial={reduce ? false : { scale: 1.9, rotate: -14, opacity: 0 }}
        animate={{ scale: 1, rotate: -4, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 460, damping: 20 }}
      >
        <span>正</span>
      </motion.div>
      <div className="iv-celebration__copy">
        <strong>{label}</strong>
        <span>{sub}</span>
      </div>
    </motion.div>
  );
}

export function InteractiveVideoStage({
  timeline,
  sceneIndex,
  sceneArt,
  lessonTrack,
  slideAnswers,
  onSelectAnswer,
  onSelectScene,
  onFinishLesson,
  romajiWeanSlot,
  scoreBadgeSlot,
  fullscreenTargetRef,
}: InteractiveVideoStageProps) {
  const reduce = useReducedMotion();
  const scene: VideoScene | undefined = timeline.scenes[sceneIndex];
  const [localTime, setLocalTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voiceActive, setVoiceActive] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [narrationProgress, setNarrationProgress] = useState<number | null>(null);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(1);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [ccOpen, setCcOpen] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);
  const [revealAll, setRevealAll] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<{ pct: number; sec: number; label: string } | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [countdownLeft, setCountdownLeft] = useState(5);
  const [waitingForDrill, setWaitingForDrill] = useState(false);
  const [wrongShakeId, setWrongShakeId] = useState<string | null>(null);

  const lastBeatIdRef = useRef<string | null>(null);
  const narratedBeatKeyRef = useRef<string | null>(null);
  const voiceSpeakingRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const lastTickSecRef = useRef<number>(6);
  const celebrationTimerRef = useRef<number | null>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const stageSelfRef = useRef<HTMLDivElement>(null);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  const clearCelebration = () => {
    if (celebrationTimerRef.current !== null) {
      window.clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
    setCelebrating(false);
  };

  // Reset per-scene playback state when changing chapter / scene (skip first mount so auto-narration isn't aborted!)
  const hasMountedSceneRef = useRef(false);
  useEffect(() => {
    if (!hasMountedSceneRef.current) {
      hasMountedSceneRef.current = true;
      return;
    }
    stopSpeaking();
    clearAdvanceTimer();
    clearCelebration();
    voiceSpeakingRef.current = false;
    narratedBeatKeyRef.current = null;
    setVoiceActive(false);
    setNarrationProgress(null);
    setLocalTime(0);
    setWaitingForDrill(false);
    setCountdownLeft(5);
    setRevealAll(false);
    setWrongShakeId(null);
    lastBeatIdRef.current = null;
    lastTickSecRef.current = 6;
    setPlaying(true);
  }, [sceneIndex, timeline.scenes[0]?.slideId]);

  // Determine active beat index from localTime (or show all beats when revealAll is on)
  const activeBeatIndex = useMemo(() => {
    if (!scene) return 0;
    if (revealAll) return scene.beats.length - 1;
    let idx = 0;
    for (let i = 0; i < scene.beats.length; i++) {
      if (localTime >= scene.beats[i].offsetSec) idx = i;
    }
    return idx;
  }, [scene, localTime, revealAll]);

  const currentBeat: VideoBeat | undefined = scene?.beats[activeBeatIndex];
  const drillBeat = useMemo(() => scene?.beats.find((b) => b.kind === 'drill'), [scene]);
  const activeDrill = drillBeat?.drill;
  const drillChosen = activeDrill ? slideAnswers[activeDrill.id] : undefined;
  const drillAnswered = drillChosen !== undefined;
  const drillRight = Boolean(activeDrill && drillChosen === activeDrill.correctIndex);

  const isOnDrillBeat = Boolean(
    activeDrill && (revealAll || (currentBeat && currentBeat.kind === 'drill'))
  );

  // Advance video clock smoothly at ~22fps while playing.
  // When real TTS narration is speaking, hold the visual clock inside the current beat
  // so the teacher's voice is NEVER cut off mid-sentence!
  useEffect(() => {
    if (!scene || !playing || waitingForDrill || revealAll) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = ((now - last) / 1000) * speed;
      last = now;

      setLocalTime((prev) => {
        const next = prev + dt;
        // Hold softly inside the current beat while narrator is still speaking it
        const beat = scene.beats[activeBeatIndex];
        if (beat && soundOn && !audioBlocked && voiceSpeakingRef.current) {
          const maxBeatTime = Math.max(beat.offsetSec, beat.offsetSec + beat.durationSec - 0.15);
          if (next > maxBeatTime) {
            return maxBeatTime;
          }
        }
        // Pause right at the interactive drill beat if unanswered
        if (
          typeof scene.drillOffsetSec === 'number' &&
          !drillAnswered &&
          prev < scene.drillOffsetSec + 0.15 &&
          next >= scene.drillOffsetSec
        ) {
          setWaitingForDrill(true);
          setCountdownLeft(5);
          lastTickSecRef.current = 6;
          return scene.drillOffsetSec;
        }
        // Auto-advance seamlessly to next scene at end of current scene
        if (next >= scene.durationSec) {
          if (sceneIndex < timeline.scenes.length - 1) {
            onSelectScene(sceneIndex + 1);
            return 0;
          }
          setPlaying(false);
          return scene.durationSec;
        }
        return next;
      });
    }, 45);

    return () => window.clearInterval(id);
  }, [scene, activeBeatIndex, soundOn, audioBlocked, playing, waitingForDrill, revealAll, speed, drillAnswered, sceneIndex, timeline.scenes.length, onSelectScene]);

  // Sync playback rate live if user changes speed while teacher is talking
  useEffect(() => {
    setSpeechRate(speed);
  }, [speed]);

  // Helper that actually speaks a beat via /api/tts MP3 stream (with OS fallback)
  const narrateBeat = (beat: VideoBeat, beatIdx: number, force = false) => {
    if (!soundOn && !force) return;
    clearAdvanceTimer();
    const text = beat.captionVi || scene?.narrationVi || '';
    if (!text.trim()) return;

    voiceSpeakingRef.current = true;
    setVoiceActive(true);
    setNarrationProgress(0);

    speak(
      text,
      'vi',
      speed,
      () => {
        voiceSpeakingRef.current = false;
        setVoiceActive(false);
        setNarrationProgress(null);

        // When narration completes naturally (and not paused/blocked/waiting on drill),
        // advance cleanly to the next beat or scene after a brief 350ms breath!
        if (!force && beat.kind !== 'drill' && scene) {
          const nextBeat = scene.beats[beatIdx + 1];
          advanceTimerRef.current = window.setTimeout(() => {
            if (nextBeat) {
              if (nextBeat.kind === 'drill' && !drillAnswered) {
                setWaitingForDrill(true);
                setCountdownLeft(5);
                lastTickSecRef.current = 6;
              }
              setLocalTime(nextBeat.offsetSec + 0.05);
            } else if (sceneIndex < timeline.scenes.length - 1) {
              onSelectScene(sceneIndex + 1);
            } else {
              setPlaying(false);
            }
          }, 350);
        }
      },
      {
        onBlocked: () => {
          voiceSpeakingRef.current = false;
          setVoiceActive(false);
          setNarrationProgress(null);
          setAudioBlocked(true);
        },
        onProgress: (ratio) => {
          setNarrationProgress(ratio);
        },
      }
    );
  };

  // AUTO-NARRATE every beat as soon as it becomes active (real teacher voice!)
  useEffect(() => {
    if (!scene || !currentBeat || !soundOn || revealAll) return;
    if (!playing && !waitingForDrill) return;
    if (audioBlocked) return;

    const beatKey = `${scene.slideId}:${currentBeat.id}`;
    if (narratedBeatKeyRef.current === beatKey) return;
    narratedBeatKeyRef.current = beatKey;

    if (sfxOn && lastBeatIdRef.current && lastBeatIdRef.current !== currentBeat.id && currentBeat.kind !== 'drill') {
      playBeatPop();
    }
    lastBeatIdRef.current = currentBeat.id;

    narrateBeat(currentBeat, activeBeatIndex, false);
  }, [scene?.slideId, currentBeat?.id, activeBeatIndex, playing, waitingForDrill, soundOn, revealAll, audioBlocked]);

  // 5-second ticking countdown while paused on interactive drill
  useEffect(() => {
    if (!waitingForDrill || drillAnswered) return;
    const id = window.setInterval(() => {
      setCountdownLeft((prev) => {
        const next = prev - 1;
        if (next > 0 && next <= 3 && sfxOn && lastTickSecRef.current !== next) {
          lastTickSecRef.current = next;
          playTickSound();
        }
        return Math.max(0, next);
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [waitingForDrill, drillAnswered, sfxOn]);

  // Listen to fullscreen state changes
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Stop speech and pending timers when leaving the classroom component for real
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      window.setTimeout(() => {
        if (!mountedRef.current) {
          stopSpeaking();
        }
      }, 60);
    };
  }, []);

  // Keyboard shortcuts: Space (play/pause), 1-4 (answer), ArrowLeft/Right (step scene)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A') {
        e.preventDefault();
        handleTogglePlay();
      } else if (isOnDrillBeat && activeDrill && ['1', '2', '3', '4'].includes(e.key)) {
        const optIdx = Number(e.key) - 1;
        if (optIdx >= 0 && optIdx < activeDrill.options.length) {
          e.preventDefault();
          handlePickAnswer(optIdx);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!scene) return null;

  const globalTime = Math.min(timeline.totalSec, scene.startSec + localTime);
  const globalPct = (globalTime / timeline.totalSec) * 100;
  const visibleBeats = revealAll
    ? scene.beats
    : scene.beats.slice(0, activeBeatIndex + 1);
  const isShowingDrillStage = isOnDrillBeat && activeDrill;

  const speakCurrentBeat = (force = false) => {
    unlockSoundFx();
    setAudioBlocked(false);
    setSoundOn(true);
    if (isShowingDrillStage && activeDrill?.audioText && force) {
      const lang: LangCode =
        activeDrill.audioLang ?? (lessonTrack === 'jp' ? 'ja' : 'en');
      voiceSpeakingRef.current = true;
      setVoiceActive(true);
      speak(
        activeDrill.audioText,
        lang,
        Math.min(1.2, 0.92 * speed),
        () => {
          voiceSpeakingRef.current = false;
          setVoiceActive(false);
        },
        { onBlocked: () => setAudioBlocked(true) }
      );
      return;
    }
    if (currentBeat) {
      narratedBeatKeyRef.current = `${scene.slideId}:${currentBeat.id}`;
      narrateBeat(currentBeat, activeBeatIndex, force);
    }
  };

  const handleToggleSound = () => {
    unlockSoundFx();
    if (soundOn && !audioBlocked) {
      stopSpeaking();
      clearAdvanceTimer();
      voiceSpeakingRef.current = false;
      setVoiceActive(false);
      setSoundOn(false);
    } else {
      setSoundOn(true);
      setAudioBlocked(false);
      if (currentBeat) {
        narratedBeatKeyRef.current = `${scene.slideId}:${currentBeat.id}`;
        narrateBeat(currentBeat, activeBeatIndex, false);
      }
    }
  };

  const handleTogglePlay = () => {
    unlockSoundFx();
    if (audioBlocked && soundOn) {
      setAudioBlocked(false);
      setPlaying(true);
      if (currentBeat) {
        narratedBeatKeyRef.current = `${scene.slideId}:${currentBeat.id}`;
        narrateBeat(currentBeat, activeBeatIndex, false);
      }
      return;
    }
    if (waitingForDrill && !drillAnswered) {
      if (voiceActive) {
        stopSpeaking();
        voiceSpeakingRef.current = false;
        setVoiceActive(false);
      } else {
        speakCurrentBeat(true);
      }
      return;
    }
    if (playing) {
      setPlaying(false);
      clearAdvanceTimer();
      stopSpeaking();
      voiceSpeakingRef.current = false;
      setVoiceActive(false);
    } else {
      if (localTime >= scene.durationSec - 0.1) {
        setLocalTime(0);
      }
      setRevealAll(false);
      setPlaying(true);
      if (soundOn && currentBeat) {
        narratedBeatKeyRef.current = `${scene.slideId}:${currentBeat.id}`;
        narrateBeat(currentBeat, activeBeatIndex, false);
      }
    }
  };

  const handlePickAnswer = (optIdx: number) => {
    if (!activeDrill) return;
    unlockSoundFx();
    setAudioBlocked(false);
    clearAdvanceTimer();
    const isRight = optIdx === activeDrill.correctIndex;
    onSelectAnswer(activeDrill.id, optIdx);
    setWaitingForDrill(false);
    if (isRight) {
      if (sfxOn) {
        playCorrectChime();
        playStampSound();
      }
      clearCelebration();
      setCelebrating(true);
      celebrationTimerRef.current = window.setTimeout(() => {
        setCelebrating(false);
        celebrationTimerRef.current = null;
      }, 2100);
      if (soundOn && activeDrill.audioText) {
        voiceSpeakingRef.current = true;
        setVoiceActive(true);
        speak(activeDrill.audioText, activeDrill.audioLang ?? 'en', 0.92, () => {
          voiceSpeakingRef.current = false;
          setVoiceActive(false);
        });
      }
    } else {
      clearCelebration();
      if (sfxOn) playWrongThud();
      setWrongShakeId(`${activeDrill.id}-${optIdx}-${Date.now()}`);
      setPlaying(false);
    }
  };

  const handleCanvasClick = (e: MouseEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement | null;
    if (el?.closest('button, a, input, [role="button"], .iv-drill-card, .art-plate')) return;
    handleTogglePlay();
  };

  const handleTimelineClick = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetSec = pct * timeline.totalSec;
    const targetScene =
      timeline.scenes.find((s) => targetSec >= s.startSec && targetSec < s.endSec) ??
      timeline.scenes[timeline.scenes.length - 1];
    if (!targetScene) return;
    stopSpeaking();
    setVoiceActive(false);
    setWaitingForDrill(false);
    setCelebrating(false);
    setRevealAll(false);
    if (targetScene.index !== sceneIndex) {
      onSelectScene(targetScene.index);
      window.setTimeout(() => {
        setLocalTime(Math.max(0, targetSec - targetScene.startSec));
      }, 20);
    } else {
      setLocalTime(Math.max(0, targetSec - targetScene.startSec));
    }
    setPlaying(true);
  };

  const handleTimelineMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const sec = pct * timeline.totalSec;
    const s =
      timeline.scenes.find((item) => sec >= item.startSec && sec < item.endSec) ??
      timeline.scenes[timeline.scenes.length - 1];
    setHoverInfo({ pct: pct * 100, sec, label: s ? s.title : '' });
  };

  const toggleFullscreen = async () => {
    const target = fullscreenTargetRef?.current ?? stageSelfRef.current;
    if (!target) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await target.requestFullscreen();
      }
    } catch {
      /* browser declined fullscreen */
    }
  };

  const handleNextSceneOrFinish = () => {
    stopSpeaking();
    setVoiceActive(false);
    if (sceneIndex < timeline.scenes.length - 1) {
      onSelectScene(sceneIndex + 1);
    } else {
      onFinishLesson();
    }
  };

  const captionText = currentBeat?.captionVi ?? scene.narrationVi;
  const activeWordProgress = useMemo(() => {
    if (narrationProgress !== null) return narrationProgress;
    if (!currentBeat || revealAll) return 1;
    return Math.max(0, Math.min(1, (localTime - currentBeat.offsetSec) / Math.max(0.8, currentBeat.durationSec)));
  }, [narrationProgress, currentBeat, localTime, revealAll]);

  const captionWords = captionText.split(' ');
  const activeWordCutoff = Math.floor(activeWordProgress * captionWords.length);

  return (
    <div className="iv-stage-shell" ref={stageSelfRef}>
      {/* ANIMATED RULED-PAPER VIDEO CANVAS */}
      <div
        className="iv-canvas"
        data-waiting={waitingForDrill ? 'true' : undefined}
        data-playing={playing && !waitingForDrill ? 'true' : undefined}
        onClick={handleCanvasClick}
        role="region"
        aria-label={`Khung bài giảng video tương tác: ${scene.title}`}
      >
        {/* Top Row inside Whiteboard */}
        <div className="iv-canvas__head">
          <div style={{ minWidth: 0 }}>
            <div className="iv-kicker">{scene.kicker}</div>
            <h2 className="iv-title">{scene.title}</h2>
          </div>

          <div className="iv-canvas__head-right">
            {audioBlocked && soundOn && (
              <button
                type="button"
                className="iv-audio-unblock"
                onClick={() => speakCurrentBeat(false)}
              >
                <Volume2 aria-hidden width={15} height={15} />
                <span>Bấm để bật tiếng giảng bài</span>
              </button>
            )}
            {waitingForDrill && !drillAnswered && (
              <CountdownBadge secondsLeft={countdownLeft} maxSeconds={5} />
            )}
            {romajiWeanSlot}
            {scoreBadgeSlot}
            <button
              type="button"
              className="iv-mode-chip"
              onClick={() => {
                if (revealAll) {
                  setRevealAll(false);
                  setLocalTime(0);
                  setPlaying(true);
                } else {
                  setRevealAll(true);
                  setPlaying(false);
                  stopSpeaking();
                  setVoiceActive(false);
                }
              }}
              title={revealAll ? 'Phát lại từ đầu theo nhịp video' : 'Hiện nhanh toàn bộ nội dung thẻ này'}
            >
              {revealAll ? (
                <>
                  <RotateCcw aria-hidden width={13} height={13} />
                  <span>Phát lại</span>
                </>
              ) : (
                <>
                  <Eye aria-hidden width={13} height={13} />
                  <span>Hiện hết</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Subtle Beat Indicator Strip inside canvas */}
        <div className="iv-beat-pills" role="tablist" aria-label="Các nhịp trong cảnh học này">
          {scene.beats.map((b, i) => {
            const done = revealAll || i < activeBeatIndex;
            const current = !revealAll && i === activeBeatIndex;
            return (
              <button
                key={b.id}
                type="button"
                role="tab"
                aria-selected={current}
                className="iv-beat-pill"
                data-state={current ? 'now' : done ? 'done' : 'todo'}
                data-drill={b.kind === 'drill' ? 'true' : undefined}
                onClick={() => {
                  setRevealAll(false);
                  setWaitingForDrill(b.kind === 'drill' && !drillAnswered);
                  setLocalTime(b.offsetSec + 0.05);
                  if (b.kind === 'drill' && !drillAnswered) {
                    setCountdownLeft(5);
                  } else {
                    setPlaying(true);
                  }
                }}
              >
                {b.kind === 'drill' ? '⚡ Phản xạ' : `Nhịp ${i + 1}`}
              </button>
            );
          })}
        </div>

        {/* MAIN VIDEO CONTENT: Either Animated Whiteboard Story OR Interactive "5s Reflex" Challenge */}
        <div className="iv-body-grid">
          <div className="iv-body-main">
            <AnimatePresence mode="wait">
              {isShowingDrillStage && activeDrill ? (
                <motion.div
                  key={`drill-${activeDrill.id}`}
                  className="iv-drill-card"
                  initial={reduce ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="iv-drill-card__top">
                    <span className="iv-drill-eyebrow">
                      {drillAnswered
                        ? drillRight
                          ? 'ĐÃ VƯỢT QUA BẪY'
                          : 'CHỮA LỖI TRỰC TIẾP'
                        : 'THỬ PHẢN XẠ 5 GIÂY · BẤM CHỌN TRỰC TIẾP'}
                    </span>
                    {activeDrill.audioText && (
                      <Audio text={activeDrill.audioText} lang={activeDrill.audioLang ?? 'en'} slow />
                    )}
                  </div>

                  <p className="iv-drill-prompt">{activeDrill.prompt}</p>

                  {(activeDrill.sentenceBefore || activeDrill.sentenceAfter) && (
                    <p
                      className={`iv-drill-sentence${activeDrill.audioLang && isCjkLang(activeDrill.audioLang) ? ' jp' : ''}`}
                      lang={activeDrill.audioLang ?? 'en'}
                    >
                      <span>{activeDrill.sentenceBefore}</span>
                      <span
                        className="blank-drill__slot"
                        data-state={!drillAnswered ? undefined : drillRight ? 'right' : 'wrong'}
                      >
                        {drillAnswered ? activeDrill.options[drillChosen!] : '___'}
                      </span>
                      <span>{activeDrill.sentenceAfter}</span>
                    </p>
                  )}

                  <div
                    className="iv-answer-grid"
                    role="group"
                    aria-label="Chọn đáp án trực tiếp trên video"
                  >
                    {activeDrill.options.map((opt, oIdx) => {
                      const selected = drillChosen === oIdx;
                      const state = !drillAnswered
                        ? undefined
                        : oIdx === activeDrill.correctIndex
                          ? 'right'
                          : selected
                            ? 'wrong'
                            : undefined;
                      const shaking = wrongShakeId?.startsWith(`${activeDrill.id}-${oIdx}-`);
                      return (
                        <motion.button
                          key={oIdx}
                          type="button"
                          className="iv-answer-tile"
                          data-state={state}
                          data-waiting={!drillAnswered ? 'true' : undefined}
                          aria-pressed={selected}
                          animate={shaking && !reduce ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
                          transition={{ duration: 0.34 }}
                          onClick={() => handlePickAnswer(oIdx)}
                        >
                          <span className="iv-answer-tile__key">{oIdx + 1}</span>
                          <span className="iv-answer-tile__label">{opt}</span>
                          {state === 'right' && (
                            <Check aria-hidden width={17} height={17} className="iv-answer-tile__ico" />
                          )}
                          {state === 'wrong' && (
                            <X aria-hidden width={17} height={17} className="iv-answer-tile__ico" />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>

                  {!drillAnswered && (
                    <p className="iv-drill-hint">
                      Mẹo: chạm thẳng vào ô đáp án (hoặc nhấn phím <kbd className="kbd-cap">1</kbd>–
                      <kbd className="kbd-cap">{activeDrill.options.length}</kbd>) để xem chấm điểm tức thì.
                    </p>
                  )}

                  {drillAnswered && (
                    <motion.div
                      className={`iv-verdict ${drillRight ? 'iv-verdict--ok' : 'iv-verdict--red'}`}
                      role="status"
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="iv-verdict__text">
                        <strong>{drillRight ? 'Chuẩn xác!' : 'Cẩn thận bẫy này:'}</strong>{' '}
                        <span>{activeDrill.trapWhyVi}</span>
                      </div>
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={handleNextSceneOrFinish}
                      >
                        {sceneIndex < timeline.scenes.length - 1 ? 'Tiếp tục video' : 'Làm bài kiểm tra'}
                        <ArrowRight aria-hidden width={15} height={15} />
                      </button>
                    </motion.div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key={`beats-${scene.slideId}`}
                  className="iv-beats-stack"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                >
                  {visibleBeats
                    .filter((b) => b.kind !== 'drill')
                    .map((beat) => {
                      if (beat.kind === 'title' && scene.kind === 'intro') {
                        return (
                          <motion.div
                            key={beat.id}
                            className="iv-beat iv-beat--lead"
                            initial={reduce ? false : { opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                          >
                            <p className="iv-lead-sentence">{beat.text}</p>
                          </motion.div>
                        );
                      }

                      if (beat.kind === 'premise') {
                        return (
                          <motion.p
                            key={beat.id}
                            className="iv-premise"
                            initial={reduce ? false : { opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                          >
                            <span className="iv-premise__tag">Mục tiêu</span>
                            <span>{beat.text}</span>
                          </motion.p>
                        );
                      }

                      if (beat.kind === 'trap-strike' && beat.trap) {
                        return (
                          <motion.div
                            key={beat.id}
                            className="iv-strike-block"
                            initial={reduce ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.32 }}
                          >
                            {beat.trap.premiseVi && (
                              <div className="iv-strike-premise">{beat.trap.premiseVi}</div>
                            )}
                            <div className="iv-strike-line">
                              <RedPenStrike text={beat.trap.wrongExample} />
                            </div>
                            {beat.trap.rightExample && (
                              <motion.div
                                className="iv-right-line"
                                initial={reduce ? false : { opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.42, duration: 0.3 }}
                              >
                                <ArrowRight aria-hidden width={16} height={16} />
                                <span>{beat.trap.rightExample}</span>
                              </motion.div>
                            )}
                          </motion.div>
                        );
                      }

                      if (beat.kind === 'rule' || beat.kind === 'summary') {
                        return (
                          <motion.div
                            key={beat.id}
                            className="iv-rule-line"
                            initial={reduce ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.34 }}
                          >
                            <span className="iv-rule-line__tag">
                              {beat.kind === 'summary' ? 'Chốt bài học' : 'Quy tắc vàng'}
                            </span>
                            <p className="iv-rule-line__text">{beat.text}</p>
                          </motion.div>
                        );
                      }

                      if (beat.kind === 'block' && beat.block) {
                        return (
                          <motion.div
                            key={beat.id}
                            className="iv-block-reveal"
                            initial={reduce ? false : { opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.36 }}
                          >
                            <BlockView block={beat.block} index={beat.blockIndex ?? 0} />
                          </motion.div>
                        );
                      }

                      return null;
                    })}

                  {/* Quick shortcut pill while reading beats if this scene has an interactive drill waiting */}
                  {activeDrill && !isShowingDrillStage && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.25 }}
                    >
                      <button
                        type="button"
                        className="iv-jump-drill-btn"
                        onClick={() => {
                          if (typeof scene.drillOffsetSec === 'number') {
                            setLocalTime(scene.drillOffsetSec + 0.05);
                            setWaitingForDrill(!drillAnswered);
                            setCountdownLeft(5);
                          }
                        }}
                      >
                        <span>Chuyển thẳng tới câu thử phản xạ</span>
                        <ArrowRight aria-hidden width={14} height={14} />
                      </button>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right-side tilted editorial illustration plate (moves subtly like an animated video card) */}
          <motion.aside
            key={sceneArt.src}
            className="iv-art-aside"
            initial={reduce ? false : { opacity: 0, rotate: -3.2, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, rotate: -0.9, scale: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="art-plate iv-polaroid">
              <img src={sceneArt.src} alt={sceneArt.altVi} />
              <p className="art-plate__caption">{sceneArt.labelVi}</p>
            </div>
            {(sceneArt.dialogueEn || sceneArt.dialogueJa) && (
              <div className="scene-bubble">
                {lessonTrack === 'jp' || lessonTrack === 'both' ? (
                  sceneArt.dialogueJa && (
                    <p className="scene-bubble__line jp" lang="ja">
                      {sceneArt.dialogueJa}
                    </p>
                  )
                ) : (
                  sceneArt.dialogueEn && (
                    <p className="scene-bubble__line" lang="en">
                      {sceneArt.dialogueEn}
                    </p>
                  )
                )}
                <p className="scene-bubble__vi">{sceneArt.dialogueVi}</p>
              </div>
            )}
          </motion.aside>
        </div>

        {/* Celebratory Cinnabar Lacquer Seal Overlay when user nails an answer */}
        <AnimatePresence>
          {celebrating && (
            <StampCelebration
              label="Chuẩn xác!"
              sub="Bắt trúng ý bản xứ, +1 phản xạ"
            />
          )}
        </AnimatePresence>
      </div>

      {/* PRO INTERACTIVE VIDEO PLAYER DOCK */}
      <footer className="iv-dock" aria-label="Thanh điều khiển bài giảng video tương tác">
        {/* Interactive seekable timeline with chapter & quiz-pause cue markers */}
        <div
          ref={timelineRef}
          className="iv-timeline"
          onClick={handleTimelineClick}
          onMouseMove={handleTimelineMove}
          onMouseLeave={() => setHoverInfo(null)}
          role="slider"
          aria-label="Thanh thời gian bài giảng"
          aria-valuemin={0}
          aria-valuemax={Math.round(timeline.totalSec)}
          aria-valuenow={Math.round(globalTime)}
          tabIndex={0}
        >
          <div className="iv-timeline__track">
            <div className="iv-timeline__fill" style={{ width: `${globalPct}%` }} />
            <div className="iv-timeline__thumb" style={{ left: `${globalPct}%` }} />
          </div>

          {timeline.cueMarkers.map((m, i) => (
            <span
              key={i}
              className={`iv-timeline__cue${m.isDrill ? ' iv-timeline__cue--drill' : ''}`}
              style={{ left: `${(m.sec / timeline.totalSec) * 100}%` }}
              title={`${formatVideoTime(m.sec)} — ${m.label}`}
            />
          ))}

          {hoverInfo && (
            <div
              className="iv-timeline__tooltip"
              style={{ left: `${Math.max(8, Math.min(92, hoverInfo.pct))}%` }}
            >
              <strong>{formatVideoTime(hoverInfo.sec)}</strong> {hoverInfo.label}
            </div>
          )}
        </div>

        {/* Player controls + Equalizer + Live karaoke CC subtitle + Speed/SFX/CC/Fullscreen */}
        <div className="iv-dock__bar">
          <div className="iv-dock__left">
            <button
              type="button"
              className="iv-play-btn"
              onClick={handleTogglePlay}
              aria-label={playing && !waitingForDrill ? 'Tạm dừng bài giảng' : 'Phát bài giảng'}
              title="Phát / Tạm dừng (Space)"
            >
              {playing && !waitingForDrill ? (
                <Pause aria-hidden width={16} height={16} />
              ) : (
                <Play aria-hidden width={16} height={16} style={{ marginLeft: 2 }} />
              )}
            </button>

            <div className="iv-eq-wrap">
              <span className="iv-eq-tag">
                <span className="iv-live-dot" data-active={playing && !waitingForDrill ? 'true' : 'false'} />
                COTI · VI
              </span>
              <div className="theater-wave" data-playing={playing && !waitingForDrill ? 'true' : 'false'} aria-hidden="true">
                {EQ_BARS.map((h, i) => (
                  <span
                    key={i}
                    style={{
                      height: `${Math.round(h * 14)}px`,
                      animationDelay: `${(i * 65) % 420}ms`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {ccOpen && (
            <div className="iv-cc-line" aria-live="polite">
              {voiceActive && <Volume2 aria-hidden width={14} height={14} style={{ flexShrink: 0, color: '#ee6858' }} />}
              <span className="iv-cc-line__text">
                {captionWords.map((w, i) => (
                  <span
                    key={i}
                    data-spoken={i <= activeWordCutoff ? 'true' : 'false'}
                  >
                    {w}{' '}
                  </span>
                ))}
              </span>
            </div>
          )}

          <div className="iv-dock__right">
            <div className="iv-stepper-cluster">
              <button
                type="button"
                className="iv-ctrl-btn"
                disabled={sceneIndex === 0}
                onClick={() => onSelectScene(sceneIndex - 1)}
                aria-label="Phần trước"
              >
                <ChevronLeft aria-hidden width={15} height={15} />
              </button>
              <span className="iv-clock">
                {formatVideoTime(globalTime)} / {formatVideoTime(timeline.totalSec)}
              </span>
              <button
                type="button"
                className="iv-ctrl-btn"
                onClick={handleNextSceneOrFinish}
                aria-label="Phần tiếp theo"
              >
                <ChevronRight aria-hidden width={15} height={15} />
              </button>
            </div>

            <div className="iv-speed-wrap">
              <button
                type="button"
                className="iv-ctrl-pill"
                onClick={() => setSpeedOpen((v) => !v)}
                aria-expanded={speedOpen}
                aria-label={`Tốc độ phát: ${speed}x`}
              >
                {speed.toFixed(speed === 1 || speed === 2 ? 1 : 2).replace(/\.00$/, '.0')}×
              </button>
              <AnimatePresence>
                {speedOpen && (
                  <motion.div
                    className="iv-speed-pop"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                  >
                    <div className="iv-speed-pop__head">
                      <span>Tốc độ</span>
                      <strong>{speed.toFixed(2)}×</strong>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={SPEED_OPTIONS.length - 1}
                      step={1}
                      value={SPEED_OPTIONS.indexOf(speed)}
                      onChange={(e) => setSpeed(SPEED_OPTIONS[Number(e.target.value)])}
                      aria-label="Chọn tốc độ phát"
                    />
                    <div className="iv-speed-pop__btns">
                      {SPEED_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          data-active={speed === opt ? 'true' : undefined}
                          onClick={() => {
                            setSpeed(opt);
                            setSpeedOpen(false);
                          }}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              className="iv-ctrl-pill"
              data-active={soundOn && !audioBlocked ? 'true' : undefined}
              onClick={handleToggleSound}
              aria-label={soundOn && !audioBlocked ? 'Tắt giọng đọc' : 'Bật giọng đọc'}
              title={soundOn && !audioBlocked ? 'Tắt tiếng giảng bài' : 'Bật tiếng giảng bài'}
            >
              {soundOn && !audioBlocked ? (
                <Volume2 aria-hidden width={14} height={14} />
              ) : (
                <VolumeX aria-hidden width={14} height={14} />
              )}
            </button>

            <button
              type="button"
              className="iv-ctrl-pill"
              data-active={sfxOn ? 'true' : undefined}
              onClick={() => setSfxOn((v) => !v)}
              aria-label={sfxOn ? 'Tắt hiệu ứng âm thanh' : 'Bật hiệu ứng âm thanh'}
              title={sfxOn ? 'Tắt SFX' : 'Bật SFX'}
            >
              <Music aria-hidden width={14} height={14} />
            </button>

            <button
              type="button"
              className="iv-ctrl-pill"
              data-active={ccOpen ? 'true' : undefined}
              onClick={() => setCcOpen((v) => !v)}
              aria-label={ccOpen ? 'Ẩn phụ đề' : 'Hiện phụ đề'}
              title="Phụ đề CC"
            >
              <Captions aria-hidden width={14} height={14} />
            </button>

            <button
              type="button"
              className="iv-ctrl-pill"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
              title="Toàn màn hình"
            >
              {isFullscreen ? (
                <Minimize2 aria-hidden width={14} height={14} />
              ) : (
                <Maximize2 aria-hidden width={14} height={14} />
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
