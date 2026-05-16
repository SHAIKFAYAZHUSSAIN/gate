import { useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_KEY = 'gate-mastery-dashboard';
const DEBOUNCE_MS = 500;

/**
 * Loads dashboard state from localStorage.
 * Returns null if no saved state exists.
 */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.error('[GATE] Failed to load state from localStorage:', err);
    return null;
  }
}

/**
 * Saves dashboard state to localStorage.
 */
function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('[GATE] Failed to save state to localStorage:', err);
  }
}

/**
 * Custom hook for persisted dashboard state.
 * Debounces writes to localStorage to avoid thrashing during rapid updates.
 *
 * @param {Array} defaultSubjects - The default SUBJECTS array from data/subjects.js
 * @returns {{ subjects, notes, updateSubtopicState, updateNotes, addSubtopic, resetAll }}
 */
export function useDashboardState(defaultSubjects) {
  const [subjects, setSubjects] = useState(() => {
    const saved = loadState();
    if (saved?.subjects) {
      // Merge saved state with defaults to pick up any new subjects/subtopics
      return mergeWithDefaults(saved.subjects, defaultSubjects);
    }
    return structuredClone(defaultSubjects);
  });

  const [notes, setNotes] = useState(() => {
    const saved = loadState();
    return saved?.notes || {};
  });

  const debounceRef = useRef(null);

  // Auto-persist on state changes (debounced)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      saveState({ subjects, notes, lastSaved: new Date().toISOString() });
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [subjects, notes]);

  /** Cycle subtopic state: red → orange → green → red */
  const updateSubtopicState = useCallback((subjectId, subtopicId) => {
    setSubjects(prev =>
      prev.map(subject => {
        if (subject.id !== subjectId) return subject;
        return {
          ...subject,
          subtopics: subject.subtopics.map(st => {
            if (st.id !== subtopicId) return st;
            const nextState = st.state === 'red' ? 'orange' : st.state === 'orange' ? 'green' : 'red';
            return { ...st, state: nextState };
          }),
        };
      })
    );
  }, []);

  /** Set a specific state for a subtopic */
  const setSubtopicState = useCallback((subjectId, subtopicId, newState) => {
    setSubjects(prev =>
      prev.map(subject => {
        if (subject.id !== subjectId) return subject;
        return {
          ...subject,
          subtopics: subject.subtopics.map(st => {
            if (st.id !== subtopicId) return st;
            return { ...st, state: newState };
          }),
        };
      })
    );
  }, []);

  /** Update markdown notes for a subtopic */
  const updateNotes = useCallback((subtopicId, content) => {
    setNotes(prev => ({ ...prev, [subtopicId]: content }));
  }, []);

  /** Add a custom subtopic to a subject */
  const addSubtopic = useCallback((subjectId, subtopicName) => {
    const newId = `${subjectId}-custom-${Date.now()}`;
    setSubjects(prev =>
      prev.map(subject => {
        if (subject.id !== subjectId) return subject;
        return {
          ...subject,
          subtopics: [
            ...subject.subtopics,
            { id: newId, name: subtopicName, state: 'red', isCustom: true },
          ],
        };
      })
    );
    return newId;
  }, []);

  /** Remove a custom subtopic */
  const removeSubtopic = useCallback((subjectId, subtopicId) => {
    setSubjects(prev =>
      prev.map(subject => {
        if (subject.id !== subjectId) return subject;
        return {
          ...subject,
          subtopics: subject.subtopics.filter(st => st.id !== subtopicId),
        };
      })
    );
    // Also clean up notes
    setNotes(prev => {
      const updated = { ...prev };
      delete updated[subtopicId];
      return updated;
    });
  }, []);

  /** Full reset — clears localStorage and resets to defaults */
  const resetAll = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSubjects(structuredClone(defaultSubjects));
    setNotes({});
  }, [defaultSubjects]);

  return {
    subjects,
    notes,
    updateSubtopicState,
    setSubtopicState,
    updateNotes,
    addSubtopic,
    removeSubtopic,
    resetAll,
  };
}

/**
 * Merge saved subjects with defaults.
 * Preserves saved progress states while picking up new subjects/subtopics.
 */
function mergeWithDefaults(saved, defaults) {
  return defaults.map(defaultSubject => {
    const savedSubject = saved.find(s => s.id === defaultSubject.id);
    if (!savedSubject) return structuredClone(defaultSubject);

    // Merge subtopics: keep saved states, add any new default subtopics
    const mergedSubtopics = defaultSubject.subtopics.map(defaultSt => {
      const savedSt = savedSubject.subtopics.find(s => s.id === defaultSt.id);
      return savedSt ? { ...defaultSt, state: savedSt.state } : { ...defaultSt };
    });

    // Also keep custom subtopics that user added
    const customSubtopics = savedSubject.subtopics.filter(st => st.isCustom);

    return {
      ...defaultSubject,
      subtopics: [...mergedSubtopics, ...customSubtopics],
    };
  });
}
