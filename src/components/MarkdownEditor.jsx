import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import './MarkdownEditor.css';

/**
 * MarkdownEditor — Final build with Challenge Mode + Word Count.
 *
 * CHALLENGE MODE ("Active Retrieval"):
 * - Any text wrapped in ==double equals== becomes hidden in preview mode.
 * - Clicking the hidden block reveals it temporarily.
 * - This creates fill-in-the-blank study sessions directly in your notes.
 *
 * WORD COUNT:
 * - Monospace footer tracks words and characters.
 * - Useful for GATE descriptive answer practice (150-word limits).
 */

const PLACEHOLDER = `# Notes for this subtopic

Start typing your notes here...

## Supported Features

**LaTeX Math:**
$$E = mc^2$$

Inline math: $\\\\sum_{i=1}^{n} i = \\\\frac{n(n+1)}{2}$

**Code Blocks:**
\`\`\`c
#include <stdio.h>
int main() {
    printf("Hello, GATE!");
    return 0;
}
\`\`\`

**Active Retrieval:**
Wrap answers in ==double equals== to hide them in Challenge Mode.

**Tables, lists, and more** — full GFM support.
`;

export default function MarkdownEditor({
  subtopicId,
  subtopicName,
  content,
  onContentChange,
}) {
  const [mode, setMode] = useState('edit'); // 'edit' | 'preview'
  const [isCrtActive, setIsCrtActive] = useState(false);
  const [challengeMode, setChallengeMode] = useState(false);
  const [localContent, setLocalContent] = useState(content || '');
  const textareaRef = useRef(null);
  const debounceRef = useRef(null);

  // Sync content from props when subtopic changes
  useEffect(() => {
    setLocalContent(content || '');
  }, [subtopicId, content]);

  // Focus textarea when entering edit mode
  useEffect(() => {
    if (mode === 'edit' && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [mode, subtopicId]);

  // Word / character count
  const wordCount = useMemo(() => {
    const text = localContent.trim();
    if (!text) return { words: 0, chars: 0 };
    const words = text.split(/\s+/).filter(Boolean).length;
    return { words, chars: text.length };
  }, [localContent]);

  // CRT dissolve transition handler
  const handleModeToggle = useCallback(() => {
    setIsCrtActive(true);
    setTimeout(() => {
      setMode(prev => prev === 'edit' ? 'preview' : 'edit');
    }, 120);
    setTimeout(() => {
      setIsCrtActive(false);
    }, 350);
  }, []);

  // Toggle challenge mode
  const handleChallengeToggle = useCallback(() => {
    setChallengeMode(prev => !prev);
  }, []);

  // Debounced auto-save on typing
  const handleTextChange = useCallback((e) => {
    const value = e.target.value;
    setLocalContent(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onContentChange(subtopicId, value);
    }, 300);
  }, [subtopicId, onContentChange]);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // Handle tab key for indentation
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.target;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const value = ta.value;
      ta.value = value.substring(0, start) + '  ' + value.substring(end);
      ta.selectionStart = ta.selectionEnd = start + 2;

      // Trigger a synthetic change to update localContent
      setLocalContent(ta.value);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onContentChange(subtopicId, ta.value);
      }, 300);
    }
  }, [subtopicId, onContentChange]);

  // Process content for Challenge Mode: replace ==text== with hidden spans
  const processedContent = useMemo(() => {
    if (!challengeMode || !localContent) return localContent;

    let counter = 0;
    return localContent.replace(/==(.*?)==/g, (_, text) => {
      const id = counter++;
      return `<span class="challenge-blank" data-id="${id}">${text}</span>`;
    });
  }, [localContent, challengeMode]);

  // Reveal a hidden challenge blank via DOM (since rehype-raw renders actual HTML)
  const handleReveal = useCallback((e) => {
    const blank = e.target.closest('.challenge-blank');
    if (blank && !blank.classList.contains('revealed')) {
      blank.classList.add('revealed');
    }
  }, []);


  return (
    <div className="md-editor">
      {/* Terminal-style header */}
      <div className="md-editor__header">
        <div className="md-editor__header-left">
          <span className="md-editor__file-icon">{'>'}</span>
          <span className="md-editor__filename">
            {subtopicName
              ? subtopicName.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '.md'
              : 'notes.md'
            }
          </span>
        </div>

        <div className="md-editor__header-right">
          {/* Challenge Mode toggle */}
          <button
            className={`md-editor__challenge-btn ${challengeMode ? 'active' : ''}`}
            onClick={handleChallengeToggle}
            title="Challenge Mode: hide ==wrapped== text for active retrieval"
            aria-label="Toggle challenge mode"
          >
            🧠 {challengeMode ? 'ON' : 'OFF'}
          </button>

          {/* Mode toggle */}
          <button
            className={`md-editor__mode-btn ${mode === 'edit' ? 'active' : ''}`}
            onClick={mode !== 'edit' ? handleModeToggle : undefined}
            aria-label="Switch to edit mode"
          >
            EDIT
          </button>
          <span className="md-editor__mode-divider">/</span>
          <button
            className={`md-editor__mode-btn ${mode === 'preview' ? 'active' : ''}`}
            onClick={mode !== 'preview' ? handleModeToggle : undefined}
            aria-label="Switch to preview mode"
          >
            PREVIEW
          </button>

          {/* Auto-save indicator */}
          <span className="md-editor__save-indicator">
            <span className="md-editor__save-dot" />
            auto-saved
          </span>
        </div>
      </div>

      {/* Content area with CRT overlay */}
      <div className="md-editor__body">
        {/* CRT Scanline Dissolve overlay */}
        <div className={`crt-overlay ${isCrtActive ? 'active' : ''}`} />

        {mode === 'edit' ? (
          <textarea
            ref={textareaRef}
            className="md-editor__textarea"
            value={localContent}
            key={`edit-${subtopicId}`}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder={PLACEHOLDER}
            spellCheck={false}
            aria-label="Markdown editor"
          />
        ) : (
          <div
            className="md-editor__preview"
            key={`preview-${subtopicId}`}
            onClick={challengeMode ? handleReveal : undefined}
          >
            {localContent ? (
              <ReactMarkdown
                remarkPlugins={[remarkMath, remarkGfm]}
                rehypePlugins={[
                  ...(challengeMode ? [rehypeRaw] : []),
                  rehypeKatex,
                  [rehypeHighlight, { detect: true, ignoreMissing: true }],
                ]}
              >
                {challengeMode ? processedContent : localContent}
              </ReactMarkdown>
            ) : (
              <div className="md-editor__empty">
                <span className="md-editor__empty-icon">📝</span>
                <span>No notes yet. Switch to EDIT mode to begin.</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Word count footer */}
      <div className="md-editor__footer">
        <span className="md-editor__wc">
          {wordCount.words} word{wordCount.words !== 1 ? 's' : ''}
        </span>
        <span className="md-editor__wc-divider">·</span>
        <span className="md-editor__wc">
          {wordCount.chars} char{wordCount.chars !== 1 ? 's' : ''}
        </span>
        {challengeMode && (
          <>
            <span className="md-editor__wc-divider">·</span>
            <span className="md-editor__wc md-editor__wc--challenge">
              🧠 Challenge Mode
            </span>
          </>
        )}
      </div>
    </div>
  );
}
