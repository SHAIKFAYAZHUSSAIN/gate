import { useMemo, useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { computeWeightedProgress } from '../data/subjects';
import './GlobalProgressBar.css';

/**
 * GlobalProgressBar — Final build with Amber Surge.
 *
 * THE AMBER SURGE:
 * - When progress crosses 25%, 50%, 75%, or 100%, a full-screen chromatic
 *   aberration overlay flickers for 1.5s. All green components intensify.
 * - This creates a "the system is responding" feedback loop.
 */

const SURGE_MILESTONES = [25, 50, 75, 100];

export default function GlobalProgressBar({ subjects }) {
  const progress = useMemo(() => computeWeightedProgress(subjects), [subjects]);
  const milestone = Math.floor(progress / 10) * 10;
  const isMilestone = progress > 0 && progress >= milestone && milestone > 0;
  const prevProgressRef = useRef(0);
  const [surgeActive, setSurgeActive] = useState(false);

  // Detect surge milestone crossing
  useEffect(() => {
    const prev = prevProgressRef.current;
    prevProgressRef.current = progress;

    for (const m of SURGE_MILESTONES) {
      if (prev < m && progress >= m) {
        // Crossed a surge milestone!
        setSurgeActive(true);
        // Also add green-surge class to body for global glow enhancement
        document.body.classList.add('green-surge');

        const timer = setTimeout(() => {
          setSurgeActive(false);
          document.body.classList.remove('green-surge');
        }, 2500);

        return () => clearTimeout(timer);
      }
    }
  }, [progress]);

  // Determine bar color based on progress
  const barColor = useMemo(() => {
    if (progress >= 80) return 'var(--state-green)';
    if (progress >= 40) return 'var(--state-orange)';
    if (progress > 0) return 'var(--state-red)';
    return 'var(--text-ghost)';
  }, [progress]);

  const glowColor = useMemo(() => {
    if (progress >= 80) return 'var(--state-green-glow)';
    if (progress >= 40) return 'var(--state-orange-glow)';
    return 'var(--state-red-glow)';
  }, [progress]);

  return (
    <>
      {/* Chromatic Aberration Surge overlay */}
      {surgeActive && <div className="chromatic-surge-overlay" />}

      <div className={`global-progress ${isMilestone ? 'glow-milestone' : ''}`}>
        <div className="global-progress__header">
          <span className="global-progress__label">
            <span className="global-progress__label-prefix">{'>'} </span>
            GATE_MASTERY.progress
          </span>
          <span className="global-progress__value">
            {progress.toFixed(1)}
            <span className="global-progress__percent">%</span>
          </span>
        </div>

        <div className="global-progress__track">
          <motion.div
            className="global-progress__fill"
            initial={{ width: 0 }}
            animate={{
              width: `${progress}%`,
              backgroundColor: barColor,
              boxShadow: `0 0 20px -4px ${glowColor}, inset 0 1px 0 rgba(255,255,255,0.15)`,
            }}
            transition={{
              width: { duration: 0.8, ease: [0.22, 0.68, 0.32, 1.0] },
              backgroundColor: { duration: 0.4 },
              boxShadow: { duration: 0.6 },
            }}
          />

          {/* Milestone markers — with surge markers at 25/50/75 */}
          {[10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90].map(mark => (
            <div
              key={mark}
              className={`global-progress__marker ${progress >= mark ? 'reached' : ''} ${
                SURGE_MILESTONES.includes(mark) ? 'surge-marker' : ''
              }`}
              style={{ left: `${mark}%` }}
            />
          ))}
        </div>

        <div className="global-progress__footer">
          <span className="global-progress__milestone-label">
            {milestone > 0 ? `Milestone: ${milestone}% reached` : 'Begin your journey'}
          </span>
          <span className="global-progress__subjects-count">
            {subjects.length} subjects tracked
          </span>
        </div>
      </div>
    </>
  );
}
