import { useState, useRef, useEffect, useCallback, useImperativeHandle, forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import { LETTERS, STROKE_PATHS } from '../data/letters.js';
import styles from './WritePage.module.css';

const VIEWBOX = 200;

function StrokeAnimator({ letter, caseType, isAnimating, onAnimationEnd }) {
  const svgRef = useRef(null);
  const animFrames = useRef([]);

  const paths = STROKE_PATHS[letter]?.[caseType] || [];

  useEffect(() => {
    animFrames.current.forEach(cancelAnimationFrame);
    animFrames.current = [];

    const svgEl = svgRef.current;
    if (!svgEl) return;

    // Reset all paths
    const pathEls = svgEl.querySelectorAll('path[data-stroke]');
    pathEls.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
      p.style.opacity = '0';
    });

    if (!isAnimating) return;

    const STROKE_DURATION = 900; // ms per stroke
    const STROKE_GAP = 200;

    paths.forEach((_, i) => {
      const delay = i * (STROKE_DURATION + STROKE_GAP);
      const timer = setTimeout(() => {
        const pathEl = svgEl.querySelector(`path[data-stroke="${i}"]`);
        if (!pathEl) return;
        const len = pathEl.getTotalLength();
        pathEl.style.opacity = '1';
        pathEl.style.transition = `stroke-dashoffset ${STROKE_DURATION}ms cubic-bezier(0.4,0,0.2,1)`;
        pathEl.style.strokeDashoffset = '0';
        if (i === paths.length - 1) {
          setTimeout(() => onAnimationEnd?.(), STROKE_DURATION + 100);
        }
      }, delay);
      animFrames.current.push(timer);
    });

    return () => animFrames.current.forEach(clearTimeout);
  }, [isAnimating, letter, caseType]);

  const displayChar = caseType === 'upper' ? letter : letter.toLowerCase();

  return (
    <div className={styles.svgWrapper}>
      {/* Ghost letter */}
      <span className={styles.ghostLetter}>{displayChar}</span>
      {/* Stroke animation overlay */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
        className={styles.strokeSvg}
        aria-hidden
      >
        {paths.map((d, i) => (
          <path
            key={i}
            data-stroke={i}
            d={d}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {/* Stroke order numbers */}
        {paths.map((d, i) => {
          // Get start point of path for label
          const match = d.match(/M\s*([\d.]+)[, ]*([\d.]+)/);
          if (!match) return null;
          const x = parseFloat(match[1]);
          const y = parseFloat(match[2]);
          return (
            <g key={`num-${i}`}>
              <circle cx={x} cy={y} r="9" fill="var(--gold)" opacity="0.85" />
              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                fontSize="10"
                fill="var(--ink)"
                fontFamily="sans-serif"
                fontWeight="bold"
              >
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const TracingCanvas = forwardRef(function TracingCanvas({ letter, caseType, onClear }, ref) {
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const lastPos = useRef(null);

  const getPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if (e.touches) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDraw = useCallback((e) => {
    e.preventDefault();
    isDrawing.current = true;
    const canvas = canvasRef.current;
    lastPos.current = getPos(e, canvas);
  }, []);

  const draw = useCallback((e) => {
    if (!isDrawing.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e, canvas);

    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = '#1a1208';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    lastPos.current = pos;
  }, []);

  const endDraw = useCallback(() => {
    isDrawing.current = false;
    lastPos.current = null;
  }, []);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onClear?.();
  }, [onClear]);

  useImperativeHandle(ref, () => ({ clear: clearCanvas }), [clearCanvas]);

  useEffect(() => {
    clearCanvas();
  }, [letter, caseType]);

  const displayChar = caseType === 'upper' ? letter : letter.toLowerCase();

  return (
    <div className={styles.traceWrapper}>
      <span className={styles.ghostLetter} style={{ opacity: 0.12 }}>{displayChar}</span>
      <canvas
        ref={canvasRef}
        width={400}
        height={400}
        className={styles.traceCanvas}
        onMouseDown={startDraw}
        onMouseMove={draw}
        onMouseUp={endDraw}
        onMouseLeave={endDraw}
        onTouchStart={startDraw}
        onTouchMove={draw}
        onTouchEnd={endDraw}
      />
    </div>
  );
});

export default function WritePage() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'he';
  const [letterIdx, setLetterIdx] = useState(0);
  const [caseType, setCaseType] = useState('upper');
  const [phase, setPhase] = useState('watch'); // 'watch' | 'trace'
  const [isAnimating, setIsAnimating] = useState(false);
  const traceRef = useRef(null);

  const letter = LETTERS[letterIdx].upper;

  function startAnimation() {
    setPhase('watch');
    setIsAnimating(false);
    // small delay so useEffect re-triggers cleanly
    setTimeout(() => setIsAnimating(true), 50);
  }

  function handleAnimationEnd() {
    setIsAnimating(false);
    setTimeout(() => setPhase('trace'), 400);
  }

  useEffect(() => {
    startAnimation();
  }, [letterIdx, caseType]);

  function goNext() {
    setLetterIdx((i) => Math.min(i + 1, LETTERS.length - 1));
  }
  function goPrev() {
    setLetterIdx((i) => Math.max(i - 1, 0));
  }

  return (
    <main className={styles.page} dir={isRTL ? 'rtl' : 'ltr'}>
      <h1 className={styles.pageTitle}>{t('write.title')}</h1>

      {/* Letter picker */}
      <div className={styles.letterPicker}>
        {LETTERS.map((l, i) => (
          <button
            key={l.upper}
            className={`${styles.letterBtn} ${i === letterIdx ? styles.activeLetter : ''}`}
            onClick={() => setLetterIdx(i)}
          >
            {l.upper}
          </button>
        ))}
      </div>

      {/* Case toggle */}
      <div className={styles.caseToggle}>
        <button
          className={`${styles.caseBtn} ${caseType === 'upper' ? styles.caseActive : ''}`}
          onClick={() => setCaseType('upper')}
        >
          {t('write.uppercase')} — A
        </button>
        <button
          className={`${styles.caseBtn} ${caseType === 'lower' ? styles.caseActive : ''}`}
          onClick={() => setCaseType('lower')}
        >
          {t('write.lowercase')} — a
        </button>
      </div>

      {/* Phase tabs */}
      <div className={styles.phaseTabs}>
        <div className={`${styles.phaseTab} ${phase === 'watch' ? styles.phaseActive : ''}`}>
          <span className={styles.phaseNum}>1</span>
          {t('write.watch')}
        </div>
        <div className={styles.phaseArrow}>→</div>
        <div className={`${styles.phaseTab} ${phase === 'trace' ? styles.phaseActive : ''}`}>
          <span className={styles.phaseNum}>2</span>
          {t('write.trace')}
        </div>
      </div>

      {/* Canvas area */}
      <div className={`${styles.canvasCard} paper-card`}>
        {phase === 'watch' ? (
          <>
            <p className={styles.phaseHint}>{t('write.watch_desc')}</p>
            <StrokeAnimator
              letter={letter}
              caseType={caseType}
              isAnimating={isAnimating}
              onAnimationEnd={handleAnimationEnd}
            />
            <div className={styles.canvasActions}>
              <button className="btn-ghost" onClick={startAnimation}>
                ↺ {t('write.replay')}
              </button>
              <button className="btn-gold" onClick={() => setPhase('trace')}>
                {t('write.trace')} →
              </button>
            </div>
          </>
        ) : (
          <>
            <p className={styles.phaseHint}>{t('write.trace_desc')}</p>
            <TracingCanvas ref={traceRef} letter={letter} caseType={caseType} />
            <div className={styles.canvasActions}>
              <button className="btn-ghost" onClick={() => setPhase('watch')}>
                ← {t('write.watch')}
              </button>
              <button className="btn-ghost" onClick={() => traceRef.current?.clear()}>
                {t('write.clear')}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Nav */}
      <div className={styles.navRow}>
        <button className="btn-ink" onClick={goPrev} disabled={letterIdx === 0}>
          ← {t('write.prev_letter')}
        </button>
        <span className={styles.currentLetter}>
          {caseType === 'upper' ? letter : letter.toLowerCase()}
        </span>
        <button className="btn-ink" onClick={goNext} disabled={letterIdx === LETTERS.length - 1}>
          {t('write.next_letter')} →
        </button>
      </div>
    </main>
  );
}
