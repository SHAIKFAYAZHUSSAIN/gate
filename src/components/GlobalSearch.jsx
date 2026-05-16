import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './GlobalSearch.css';

/**
 * GlobalSearch — Persistent search bar that filters subjects and subtopics in real-time.
 *
 * WHY this feature:
 * - With 12 subjects and 70+ subtopics, visual scanning fails at scale.
 * - Real-time filtering creates an instant "jump to" UX — type "pipe" and
 *   only Pipelining-related cards appear.
 * - Searching by subtopic name also reveals which subject it belongs to.
 */
export default function GlobalSearch({ subjects, onFilter }) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  // Keyboard shortcut: Ctrl+K to focus search
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Filter logic — match against subject name, shortName, or any subtopic name
  const filteredIds = useMemo(() => {
    if (!query.trim()) return null; // null means "show all"

    const q = query.toLowerCase().trim();
    const matching = new Set();

    for (const subject of subjects) {
      // Match subject name or shortName
      if (
        subject.name.toLowerCase().includes(q) ||
        subject.shortName.toLowerCase().includes(q)
      ) {
        matching.add(subject.id);
        continue;
      }
      // Match any subtopic name
      for (const st of subject.subtopics) {
        if (st.name.toLowerCase().includes(q)) {
          matching.add(subject.id);
          break;
        }
      }
    }

    return matching;
  }, [query, subjects]);

  // Propagate filter to parent
  useEffect(() => {
    onFilter(filteredIds);
  }, [filteredIds, onFilter]);

  const handleClear = useCallback(() => {
    setQuery('');
    inputRef.current?.focus();
  }, []);

  const resultCount = filteredIds ? filteredIds.size : subjects.length;

  return (
    <div className={`global-search ${isFocused ? 'global-search--focused' : ''}`}>
      <div className="global-search__icon">⌕</div>
      <input
        ref={inputRef}
        type="text"
        className="global-search__input"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder="Search subjects & subtopics...  (Ctrl+K)"
        spellCheck={false}
        aria-label="Search subjects and subtopics"
      />
      {query && (
        <span className="global-search__count">
          {resultCount} match{resultCount !== 1 ? 'es' : ''}
        </span>
      )}
      {query && (
        <button
          className="global-search__clear"
          onClick={handleClear}
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
}
