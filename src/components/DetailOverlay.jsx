import { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import StatusOrb from './StatusOrb';
import MarkdownEditor from './MarkdownEditor';
import './DetailOverlay.css';

/**
 * DetailOverlay — Phase 3: Now with per-subtopic Markdown notes.
 *
 * WHY per-subtopic (not per-subject):
 * - GATE is too dense for a single "subject dump."
 * - Clicking "Instruction Pipelining" on the left shows ONLY its notes on the right.
 * - This granularity enables future "Active Retrieval / Flashcard" layers.
 *
 * FLOW:
 * 1. User clicks a subject card → overlay opens
 * 2. User clicks a subtopic name → it becomes "selected" (highlighted)
 * 3. Right column loads that subtopic's notes in the Markdown editor
 * 4. Notes auto-save to localStorage as the user types
 */

const STATE_LABELS = {
  red: 'Not Started',
  orange: 'In Progress',
  green: 'Mastered',
};

// Framer variants
const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const panelVariants = {
  hidden: {
    opacity: 0,
    scale: 0.85,
    y: 40,
    filter: 'blur(20px)',
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.5,
      ease: [0.22, 0.68, 0.32, 1.0],
      filter: { duration: 0.4 },
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    y: 20,
    filter: 'blur(12px)',
    transition: {
      duration: 0.35,
      ease: [0.4, 0, 0.6, 1],
    },
  },
};

const subtopicVariants = {
  hidden: { opacity: 0, x: -16 },
  visible: (i) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: 0.15 + i * 0.04,
      duration: 0.35,
      ease: [0.22, 0.68, 0.32, 1.0],
    },
  }),
};

export default function DetailOverlay({
  subject,
  notes,
  onClose,
  onToggleState,
  onAddSubtopic,
  onRemoveSubtopic,
  onUpdateNotes,
}) {
  const inputRef = useRef(null);
  const panelRef = useRef(null);

  // Track which subtopic is selected for notes
  const [selectedSubtopicId, setSelectedSubtopicId] = useState(null);

  const selectedSubtopic = selectedSubtopicId
    ? subject.subtopics.find(st => st.id === selectedSubtopicId)
    : null;

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Close on backdrop click
  const handleBackdropClick = (e) => {
    if (panelRef.current && !panelRef.current.contains(e.target)) {
      onClose();
    }
  };

  // Select a subtopic for notes
  const handleSubtopicSelect = useCallback((subtopicId) => {
    setSelectedSubtopicId(prev => prev === subtopicId ? null : subtopicId);
  }, []);

  // Add custom subtopic
  const handleAddSubtopic = () => {
    const name = inputRef.current?.value?.trim();
    if (!name) return;
    onAddSubtopic(subject.id, name);
    inputRef.current.value = '';
    inputRef.current.focus();
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter') handleAddSubtopic();
  };

  if (!subject) return null;

  const greenCount = subject.subtopics.filter(s => s.state === 'green').length;
  const orangeCount = subject.subtopics.filter(s => s.state === 'orange').length;
  const total = subject.subtopics.length;
  const subjectProgress = total > 0
    ? ((greenCount + orangeCount * 0.5) / total * 100).toFixed(0)
    : 0;

  return (
    <AnimatePresence>
      <motion.div
        className="detail-overlay"
        variants={backdropVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        transition={{ duration: 0.4, ease: 'easeOut' }}
        onClick={handleBackdropClick}
      >
        <motion.div
          ref={panelRef}
          className="detail-panel glass-deep"
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {/* Panel Header */}
          <div className="detail-panel__header">
            <div className="detail-panel__header-left">
              <span className="detail-panel__icon">{subject.icon}</span>
              <div>
                <h2 className="detail-panel__title">{subject.name}</h2>
                <span className="detail-panel__meta">
                  {subject.shortName} · Weight: {subject.weight}% · Progress: {subjectProgress}%
                </span>
              </div>
            </div>
            <button
              className="detail-panel__close"
              onClick={onClose}
              aria-label="Close detail panel"
            >
              <span className="detail-panel__close-icon">✕</span>
              <span className="detail-panel__close-hint">ESC</span>
            </button>
          </div>

          {/* Panel Body: Two Columns */}
          <div className="detail-panel__body">
            {/* Left Column — Subtopic Toggles + Orb */}
            <div className="detail-panel__left">
              {/* Matter.js Orb — large, active */}
              <div className="detail-panel__orb-container">
                <StatusOrb
                  subtopics={subject.subtopics}
                  active={true}
                  size="large"
                />
                <span className="detail-panel__orb-label">Status Orb</span>
              </div>

              {/* Subtopic list */}
              <div className="detail-panel__subtopics">
                <div className="detail-panel__subtopics-header">
                  <span className="detail-panel__subtopics-title">
                    {'>'} subtopics ({total})
                  </span>
                  <span className="detail-panel__subtopics-stats">
                    <span className="state-dot green" /> {greenCount}
                    <span className="state-dot orange" style={{ marginLeft: 8 }} /> {orangeCount}
                    <span className="state-dot red" style={{ marginLeft: 8 }} /> {total - greenCount - orangeCount}
                  </span>
                </div>

                <ul className="detail-panel__subtopic-list">
                  {subject.subtopics.map((st, i) => (
                    <motion.li
                      key={st.id}
                      className={`detail-panel__subtopic detail-panel__subtopic--${st.state} ${
                        selectedSubtopicId === st.id ? 'detail-panel__subtopic--selected' : ''
                      }`}
                      custom={i}
                      variants={subtopicVariants}
                      initial="hidden"
                      animate="visible"
                    >
                      {/* State toggle button */}
                      <button
                        className={`detail-panel__toggle detail-panel__toggle--${st.state}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleState(subject.id, st.id);
                        }}
                        title={`Current: ${STATE_LABELS[st.state]}. Click to advance.`}
                        aria-label={`Toggle ${st.name} state`}
                      >
                        <span className={`state-dot ${st.state}`} />
                      </button>

                      {/* Subtopic name — clickable for notes selection */}
                      <button
                        className="detail-panel__subtopic-name-btn"
                        onClick={() => handleSubtopicSelect(st.id)}
                        title="Click to open notes for this subtopic"
                      >
                        <span className="detail-panel__subtopic-name">{st.name}</span>
                        {notes[st.id] && (
                          <span className="detail-panel__has-notes" title="Has notes">
                            📝
                          </span>
                        )}
                      </button>

                      <span className="detail-panel__subtopic-state">
                        {STATE_LABELS[st.state]}
                      </span>

                      {st.isCustom && (
                        <button
                          className="detail-panel__remove"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveSubtopic(subject.id, st.id);
                          }}
                          title="Remove custom subtopic"
                          aria-label={`Remove ${st.name}`}
                        >
                          ×
                        </button>
                      )}
                    </motion.li>
                  ))}
                </ul>

                {/* Add custom subtopic */}
                <div className="detail-panel__add-row">
                  <input
                    ref={inputRef}
                    type="text"
                    className="detail-panel__add-input"
                    placeholder="+ Add custom subtopic..."
                    onKeyDown={handleInputKeyDown}
                    maxLength={80}
                  />
                  <button
                    className="detail-panel__add-btn"
                    onClick={handleAddSubtopic}
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column — Per-Subtopic Markdown Notes */}
            <div className="detail-panel__right">
              {selectedSubtopic ? (
                <MarkdownEditor
                  key={selectedSubtopicId}
                  subtopicId={selectedSubtopicId}
                  subtopicName={selectedSubtopic.name}
                  content={notes[selectedSubtopicId] || ''}
                  onContentChange={onUpdateNotes}
                />
              ) : (
                <div className="detail-panel__notes-container">
                  <div className="detail-panel__notes-header">
                    <span className="detail-panel__notes-title">
                      {'>'} notes.md
                    </span>
                    <span className="detail-panel__notes-hint">
                      Select a subtopic
                    </span>
                  </div>
                  <div className="detail-panel__notes-body">
                    <div className="detail-panel__notes-placeholder">
                      <span className="detail-panel__notes-cursor">▊</span>
                      <span>Click a subtopic on the left to open its notes...</span>
                      <br /><br />
                      <span style={{ color: 'var(--text-ghost)' }}>
                        Each subtopic gets its own Markdown file with:<br />
                        ✦ LaTeX math formulas<br />
                        ✦ C/C++/Java/SQL syntax highlighting<br />
                        ✦ Tables, lists, and GFM support<br />
                        ✦ Auto-save to localStorage
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
