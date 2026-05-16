import { useCallback } from 'react';
import { motion } from 'framer-motion';
import './Layout.css';

/**
 * Layout — The cinematic shell of the dashboard.
 *
 * FINAL BUILD:
 * - Export button in footer downloads full localStorage state as JSON.
 * - Responsive header collapses gracefully on mobile.
 */

const STORAGE_KEY = 'gate-mastery-dashboard';

export default function Layout({ children }) {
  // System Export — downloads the entire dashboard state as JSON
  const handleExport = useCallback(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        alert('No data to export. Start tracking progress first.');
        return;
      }

      const data = JSON.parse(raw);
      data.exportedAt = new Date().toISOString();
      data.version = '1.0.0';

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `gate_progress_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('[GATE] Export failed:', err);
    }
  }, []);

  return (
    <div className="layout">
      {/* Ambient background orbs */}
      <div className="layout__ambient">
        <div className="layout__orb layout__orb--amber" />
        <div className="layout__orb layout__orb--red" />
        <div className="layout__orb layout__orb--blue" />
      </div>

      {/* Header */}
      <motion.header
        className="layout__header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 0.68, 0.32, 1.0] }}
      >
        <div className="layout__header-left">
          <h1 className="layout__title">
            <span className="layout__title-bracket">[</span>
            GATE
            <span className="layout__title-accent"> CS</span>
            <span className="layout__title-bracket">]</span>
          </h1>
          <span className="layout__subtitle">mastery.dashboard</span>
        </div>
        <div className="layout__header-right">
          <div className="layout__status-indicator" />
          <span className="layout__status-text">SYSTEM ACTIVE</span>
        </div>
      </motion.header>

      {/* Main content area */}
      <motion.main
        className="layout__main"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 0.68, 0.32, 1.0] }}
      >
        {children}
      </motion.main>

      {/* Footer */}
      <footer className="layout__footer">
        <span className="layout__footer-text">
          {'>'} vibecoding session — all progress persisted locally
        </span>
        <div className="layout__footer-actions">
          <button
            className="layout__export-btn"
            onClick={handleExport}
            title="Download your progress and notes as a JSON backup file"
          >
            ⬡ SYSTEM EXPORT
          </button>
          <span className="layout__footer-version">v1.0.0</span>
        </div>
      </footer>
    </div>
  );
}
