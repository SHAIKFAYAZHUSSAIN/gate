import { useState, useCallback, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { SUBJECTS } from './data/subjects';
import { useDashboardState } from './hooks/useDashboardState';
import Layout from './components/Layout';
import GlobalProgressBar from './components/GlobalProgressBar';
import GlobalSearch from './components/GlobalSearch';
import SubjectCard from './components/SubjectCard';
import DetailOverlay from './components/DetailOverlay';
import './App.css';

/**
 * App — Final build: wires search, surge effects, responsive grid,
 * and the complete data flow from cards → overlay → notes → persistence.
 */
function App() {
  const {
    subjects,
    notes,
    updateSubtopicState,
    updateNotes,
    addSubtopic,
    removeSubtopic,
  } = useDashboardState(SUBJECTS);

  const [activeSubjectId, setActiveSubjectId] = useState(null);
  const [filteredIds, setFilteredIds] = useState(null); // null = show all

  // Find the active subject for the overlay
  const activeSubject = activeSubjectId
    ? subjects.find(s => s.id === activeSubjectId)
    : null;

  // Determine which subjects are visible based on search filter
  const visibleSubjects = useMemo(() => {
    if (!filteredIds) return subjects;
    return subjects.filter(s => filteredIds.has(s.id));
  }, [subjects, filteredIds]);

  const handleSubjectClick = useCallback((subjectId) => {
    setActiveSubjectId(subjectId);
  }, []);

  const handleCloseOverlay = useCallback(() => {
    setActiveSubjectId(null);
  }, []);

  const handleToggleState = useCallback((subjectId, subtopicId) => {
    updateSubtopicState(subjectId, subtopicId);
  }, [updateSubtopicState]);

  const handleAddSubtopic = useCallback((subjectId, name) => {
    addSubtopic(subjectId, name);
  }, [addSubtopic]);

  const handleRemoveSubtopic = useCallback((subjectId, subtopicId) => {
    removeSubtopic(subjectId, subtopicId);
  }, [removeSubtopic]);

  const handleSearchFilter = useCallback((ids) => {
    setFilteredIds(ids);
  }, []);

  return (
    <Layout>
      {/* Global weighted progress — with Amber Surge at milestones */}
      <GlobalProgressBar subjects={subjects} />

      {/* Global Search — filters cards in real-time */}
      <GlobalSearch subjects={subjects} onFilter={handleSearchFilter} />

      {/* Subject grid — 4-column Mission Control, filtered by search */}
      <section className="subject-grid" aria-label="GATE CS Subjects">
        {subjects.map((subject, index) => (
          <SubjectCard
            key={subject.id}
            subject={subject}
            index={index}
            onClick={handleSubjectClick}
            hidden={filteredIds !== null && !filteredIds.has(subject.id)}
          />
        ))}
      </section>

      {/* Cinematic dive overlay */}
      <AnimatePresence>
        {activeSubject && (
          <DetailOverlay
            key={activeSubject.id}
            subject={activeSubject}
            notes={notes}
            onClose={handleCloseOverlay}
            onToggleState={handleToggleState}
            onAddSubtopic={handleAddSubtopic}
            onRemoveSubtopic={handleRemoveSubtopic}
            onUpdateNotes={updateNotes}
          />
        )}
      </AnimatePresence>
    </Layout>
  );
}

export default App;
