/**
 * GATE CS Mastery Dashboard — Subject Data (Source of Truth)
 *
 * Weights are calibrated for GATE CS strategy:
 * - General Aptitude (15%) and Engineering Mathematics (13%) are non-negotiable.
 * - Data Structures & Algorithms has the highest technical weight (12%).
 * - Total: 100%
 *
 * States: 'red' (Not Started) | 'orange' (In Progress) | 'green' (Mastered)
 */

export const SUBJECTS = [
  {
    id: 'general-aptitude',
    name: 'General Aptitude',
    shortName: 'GA',
    weight: 15,
    icon: '🧠',
    subtopics: [
      { id: 'ga-verbal', name: 'Verbal Ability', state: 'red' },
      { id: 'ga-numerical', name: 'Numerical Ability', state: 'red' },
      { id: 'ga-reasoning', name: 'Analytical & Logical Reasoning', state: 'red' },
      { id: 'ga-spatial', name: 'Spatial Aptitude', state: 'red' },
      { id: 'ga-data-interp', name: 'Data Interpretation', state: 'red' },
    ],
  },
  {
    id: 'engineering-math',
    name: 'Engineering Mathematics',
    shortName: 'MATH',
    weight: 13,
    icon: '∫',
    subtopics: [
      { id: 'math-linear-algebra', name: 'Linear Algebra', state: 'red' },
      { id: 'math-calculus', name: 'Calculus', state: 'red' },
      { id: 'math-probability', name: 'Probability & Statistics', state: 'red' },
      { id: 'math-combinatorics', name: 'Combinatorics', state: 'red' },
      { id: 'math-set-theory', name: 'Set Theory & Algebra', state: 'red' },
    ],
  },
  {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    shortName: 'DSA',
    weight: 12,
    icon: '⚙',
    subtopics: [
      { id: 'dsa-arrays', name: 'Arrays & Strings', state: 'red' },
      { id: 'dsa-linked-list', name: 'Linked Lists', state: 'red' },
      { id: 'dsa-stacks-queues', name: 'Stacks & Queues', state: 'red' },
      { id: 'dsa-trees', name: 'Trees (BST, AVL, B-Trees)', state: 'red' },
      { id: 'dsa-graphs', name: 'Graph Algorithms', state: 'red' },
      { id: 'dsa-hashing', name: 'Hashing', state: 'red' },
      { id: 'dsa-sorting', name: 'Sorting & Searching', state: 'red' },
      { id: 'dsa-dp', name: 'Dynamic Programming', state: 'red' },
      { id: 'dsa-greedy', name: 'Greedy Algorithms', state: 'red' },
      { id: 'dsa-complexity', name: 'Asymptotic Analysis', state: 'red' },
    ],
  },
  {
    id: 'discrete-math',
    name: 'Discrete Mathematics',
    shortName: 'DM',
    weight: 8,
    icon: '◇',
    subtopics: [
      { id: 'dm-propositional', name: 'Propositional Logic', state: 'red' },
      { id: 'dm-predicate', name: 'Predicate Logic', state: 'red' },
      { id: 'dm-sets-relations', name: 'Sets, Relations & Functions', state: 'red' },
      { id: 'dm-groups', name: 'Groups & Lattices', state: 'red' },
      { id: 'dm-graph-theory', name: 'Graph Theory', state: 'red' },
      { id: 'dm-counting', name: 'Counting & Combinatorics', state: 'red' },
    ],
  },
  {
    id: 'os',
    name: 'Operating Systems',
    shortName: 'OS',
    weight: 9,
    icon: '⊞',
    subtopics: [
      { id: 'os-process', name: 'Process Management', state: 'red' },
      { id: 'os-threads', name: 'Threads & Concurrency', state: 'red' },
      { id: 'os-scheduling', name: 'CPU Scheduling', state: 'red' },
      { id: 'os-sync', name: 'Synchronization & Deadlocks', state: 'red' },
      { id: 'os-memory', name: 'Memory Management', state: 'red' },
      { id: 'os-virtual', name: 'Virtual Memory & Paging', state: 'red' },
      { id: 'os-file', name: 'File Systems', state: 'red' },
      { id: 'os-disk', name: 'Disk Scheduling', state: 'red' },
    ],
  },
  {
    id: 'coa',
    name: 'Computer Organization & Architecture',
    shortName: 'COA',
    weight: 8,
    icon: '⬡',
    subtopics: [
      { id: 'coa-number-rep', name: 'Number Representation', state: 'red' },
      { id: 'coa-alu', name: 'ALU & Data Path Design', state: 'red' },
      { id: 'coa-pipeline', name: 'Pipelining', state: 'red' },
      { id: 'coa-cache', name: 'Cache Memory', state: 'red' },
      { id: 'coa-main-mem', name: 'Main & Secondary Memory', state: 'red' },
      { id: 'coa-io', name: 'I/O Organization', state: 'red' },
    ],
  },
  {
    id: 'dbms',
    name: 'Database Management Systems',
    shortName: 'DBMS',
    weight: 7,
    icon: '⊟',
    subtopics: [
      { id: 'dbms-er', name: 'ER Model & Relational Model', state: 'red' },
      { id: 'dbms-sql', name: 'SQL & Relational Algebra', state: 'red' },
      { id: 'dbms-normal', name: 'Normalization', state: 'red' },
      { id: 'dbms-txn', name: 'Transactions & Concurrency', state: 'red' },
      { id: 'dbms-indexing', name: 'Indexing (B/B+ Trees)', state: 'red' },
      { id: 'dbms-file-org', name: 'File Organization', state: 'red' },
    ],
  },
  {
    id: 'cn',
    name: 'Computer Networks',
    shortName: 'CN',
    weight: 7,
    icon: '⊕',
    subtopics: [
      { id: 'cn-osi', name: 'OSI & TCP/IP Model', state: 'red' },
      { id: 'cn-data-link', name: 'Data Link Layer Protocols', state: 'red' },
      { id: 'cn-network', name: 'Network Layer & IP Addressing', state: 'red' },
      { id: 'cn-routing', name: 'Routing Algorithms', state: 'red' },
      { id: 'cn-transport', name: 'Transport Layer (TCP/UDP)', state: 'red' },
      { id: 'cn-app', name: 'Application Layer (DNS, HTTP)', state: 'red' },
      { id: 'cn-security', name: 'Network Security Basics', state: 'red' },
    ],
  },
  {
    id: 'toc',
    name: 'Theory of Computation',
    shortName: 'TOC',
    weight: 7,
    icon: '∞',
    subtopics: [
      { id: 'toc-fa', name: 'Finite Automata & Regular Languages', state: 'red' },
      { id: 'toc-cfg', name: 'Context-Free Grammars & PDA', state: 'red' },
      { id: 'toc-turing', name: 'Turing Machines', state: 'red' },
      { id: 'toc-decidability', name: 'Decidability & Undecidability', state: 'red' },
      { id: 'toc-complexity', name: 'Complexity Classes (P, NP)', state: 'red' },
    ],
  },
  {
    id: 'programming',
    name: 'Programming & Data Structures',
    shortName: 'PROG',
    weight: 6,
    icon: '⌥',
    subtopics: [
      { id: 'prog-c-basics', name: 'C Programming Fundamentals', state: 'red' },
      { id: 'prog-pointers', name: 'Pointers & Memory', state: 'red' },
      { id: 'prog-recursion', name: 'Recursion', state: 'red' },
      { id: 'prog-structures', name: 'Structures & Unions', state: 'red' },
      { id: 'prog-file-handling', name: 'File Handling in C', state: 'red' },
    ],
  },
  {
    id: 'compiler',
    name: 'Compiler Design',
    shortName: 'CD',
    weight: 5,
    icon: '⟐',
    subtopics: [
      { id: 'cd-lexical', name: 'Lexical Analysis', state: 'red' },
      { id: 'cd-parsing', name: 'Parsing (Top-Down & Bottom-Up)', state: 'red' },
      { id: 'cd-syntax', name: 'Syntax-Directed Translation', state: 'red' },
      { id: 'cd-intermediate', name: 'Intermediate Code Generation', state: 'red' },
      { id: 'cd-optimization', name: 'Code Optimization', state: 'red' },
    ],
  },
  {
    id: 'digital-logic',
    name: 'Digital Logic',
    shortName: 'DL',
    weight: 3,
    icon: '⊻',
    subtopics: [
      { id: 'dl-boolean', name: 'Boolean Algebra & Minimization', state: 'red' },
      { id: 'dl-combinational', name: 'Combinational Circuits (MUX, Decoder)', state: 'red' },
      { id: 'dl-sequential', name: 'Sequential Circuits (Flip-Flops, Counters)', state: 'red' },
      { id: 'dl-number', name: 'Number Systems & Conversions', state: 'red' },
    ],
  },
];

/** Total weight integrity check — must equal 100 */
const totalWeight = SUBJECTS.reduce((sum, s) => sum + s.weight, 0);
if (totalWeight !== 100) {
  console.warn(`[GATE Data] Weight integrity check failed: total = ${totalWeight}, expected 100`);
}

/**
 * Compute the weighted global progress (0-100).
 * Each subtopic in 'green' = full credit, 'orange' = 50% credit, 'red' = 0%.
 */
export function computeWeightedProgress(subjects) {
  let totalWeightedScore = 0;

  for (const subject of subjects) {
    const { weight, subtopics } = subject;
    if (!subtopics || subtopics.length === 0) continue;

    let subjectScore = 0;
    for (const st of subtopics) {
      if (st.state === 'green') subjectScore += 1;
      else if (st.state === 'orange') subjectScore += 0.5;
      // 'red' = 0
    }

    // Normalize to 0-1 for this subject
    const normalized = subjectScore / subtopics.length;
    totalWeightedScore += normalized * weight;
  }

  return totalWeightedScore; // already 0-100 since weights sum to 100
}

/**
 * Get the dominant state for a subject card display.
 * Priority: if any green → 'mixed', if any orange → 'orange', else 'red'
 */
export function getSubjectState(subtopics) {
  const hasGreen = subtopics.some(s => s.state === 'green');
  const hasOrange = subtopics.some(s => s.state === 'orange');
  const allGreen = subtopics.every(s => s.state === 'green');
  const allRed = subtopics.every(s => s.state === 'red');

  if (allGreen) return 'green';
  if (allRed) return 'red';
  if (hasGreen || hasOrange) return 'orange';
  return 'red';
}
