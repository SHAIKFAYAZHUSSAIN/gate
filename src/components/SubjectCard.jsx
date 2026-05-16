import { useState } from 'react';
import { motion } from 'framer-motion';
import { getSubjectState } from '../data/subjects';
import StatusOrb from './StatusOrb';
import './StatusOrb.css';
import './SubjectCard.css';

/**
 * SubjectCard — Phase 2: Now with Matter.js Status Orb.
 *
 * CPU Optimization: The orb's physics engine only runs when the card is hovered.
 * This means 11 of 12 cards are always "sleeping" — no idle CPU drain.
 *
 * WHY the hover-activation:
 * - 12 simultaneous physics engines = potential frame drops on 16GB.
 * - Hover-to-activate creates a "power up" moment — the marbles come alive when
 *   you focus on a subject, reinforcing the idea of "activating" your study session.
 */
export default function SubjectCard({ subject, index, onClick, hidden = false }) {
  const [isHovered, setIsHovered] = useState(false);
  const state = getSubjectState(subject.subtopics);
  const completedCount = subject.subtopics.filter(s => s.state === 'green').length;
  const inProgressCount = subject.subtopics.filter(s => s.state === 'orange').length;
  const totalCount = subject.subtopics.length;

  return (
    <motion.div
      className={`subject-card subject-card--${state} ${hidden ? 'subject-card--hidden' : ''}`}
      onClick={() => onClick?.(subject.id)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        delay: index * 0.06,
        ease: [0.22, 0.68, 0.32, 1.0],
      }}
      whileHover={{
        scale: 1.02,
        transition: { duration: 0.3 },
      }}
      whileTap={{ scale: 0.98 }}
      layout
    >
      {/* State glow border */}
      <div className={`subject-card__glow subject-card__glow--${state}`} />

      {/* Header */}
      <div className="subject-card__header">
        <span className="subject-card__icon">{subject.icon}</span>
        <span className="subject-card__weight">{subject.weight}%</span>
      </div>

      {/* Name */}
      <h3 className="subject-card__name">{subject.name}</h3>
      <span className="subject-card__short">{subject.shortName}</span>

      {/* Status Orb — physics only on hover */}
      <div className="subject-card__orb-wrapper">
        <StatusOrb
          subtopics={subject.subtopics}
          active={isHovered}
          size="small"
        />
      </div>

      {/* Progress micro-bar */}
      <div className="subject-card__progress-track">
        <div
          className="subject-card__progress-fill subject-card__progress-fill--green"
          style={{ width: `${(completedCount / totalCount) * 100}%` }}
        />
        <div
          className="subject-card__progress-fill subject-card__progress-fill--orange"
          style={{
            width: `${(inProgressCount / totalCount) * 100}%`,
            left: `${(completedCount / totalCount) * 100}%`,
          }}
        />
      </div>

      {/* Stats footer */}
      <div className="subject-card__stats">
        <span className="subject-card__stat">
          <span className="state-dot green" /> {completedCount}
        </span>
        <span className="subject-card__stat">
          <span className="state-dot orange" /> {inProgressCount}
        </span>
        <span className="subject-card__stat">
          <span className="state-dot red" /> {totalCount - completedCount - inProgressCount}
        </span>
      </div>

      {/* Click hint */}
      <div className="subject-card__hint">
        <span>{'>'} dive in</span>
      </div>
    </motion.div>
  );
}
