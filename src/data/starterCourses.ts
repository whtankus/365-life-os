import type { AcademyCourse, AcademySubject } from '../types/lifeOs';

export interface CourseCategoryGroup {
  category: string;
  subjects: AcademySubject[];
}

export const COURSE_CATEGORIES: CourseCategoryGroup[] = [
  { category: 'Programming', subjects: ['Java', 'OOP', 'Spring Boot', 'SQL', 'DSA', 'Computer Networks', 'Git & GitHub'] },
  { category: 'Mathematics', subjects: ['Arithmetic', 'Algebra', 'Geometry', 'Trigonometry', 'Calculus', 'Probability', 'Statistics', 'Mathematics'] },
  { category: 'Science', subjects: ['Physics', 'Thermodynamics', 'Quantum Mechanics', 'Relativity', 'Astronomy', 'Cosmology'] },
  { category: 'Other Disciplines', subjects: ['English', 'Writing', 'Speaking', 'Psychology', 'History', 'Archaeology', 'Economics', 'Finance', 'Entrepreneurship', 'Critical Thinking'] },
];

export function getCategoryForSubject(subject: AcademySubject): string {
  return COURSE_CATEGORIES.find((g) => g.subjects.includes(subject))?.category ?? 'Other Disciplines';
}

function makeCourse(
  id: string,
  title: string,
  subject: AcademySubject,
  description: string,
  lessons: { title: string; mins: number; summary?: string; quizQ?: string; quizA?: string }[]
): AcademyCourse {
  const now = new Date().toISOString();
  return {
    id,
    title,
    subject,
    description,
    studyMinutes: 0,
    modules: [
      {
        id: `${id}-m1`,
        title: 'Core Learning Path',
        lessons: lessons.map((l, i) => ({
          id: `${id}-l${i + 1}`,
          title: l.title,
          durationMinutes: l.mins,
          completed: false,
          readingSummary: l.summary,
          quizQuestion: l.quizQ,
          quizAnswer: l.quizA,
        })),
      },
    ],
    createdAt: now,
  };
}

export function buildStarterCourses(): AcademyCourse[] {
  return [
    // Programming & CS
    makeCourse('course-java', 'Java Fundamentals & JVM', 'Java', 'Syntax, types, control flow, memory model, and OOP.', [
      { title: 'Types, control flow & JVM stack vs heap', mins: 35, summary: 'Primitive types live on stack frames; objects live on the heap.', quizQ: 'Where are Java objects allocated?', quizA: 'On the JVM Heap.' },
      { title: 'Classes, interfaces & polymorphism', mins: 40, summary: 'Compose behavior with interfaces and clean method contracts.' },
    ]),
    makeCourse('course-java-adv', 'Advanced Java: Collections, Generics & Threads', 'Java', 'Generics, Collections, Exception Handling & Multithreading.', [
      { title: 'Collections & Generics internals', mins: 40, summary: 'HashMap, TreeMap, wildcard bounds (? extends / ? super).' },
      { title: 'Exception Handling & Multithreading', mins: 45, summary: 'Checked vs unchecked exceptions, Executors, CompletableFuture & locks.' },
    ]),
    makeCourse('course-oop', 'Object-Oriented Programming & SOLID', 'OOP', 'Encapsulation, inheritance, composition & design patterns.', [
      { title: 'SOLID principles & clean architecture', mins: 35 },
      { title: 'Strategy, Factory & Observer patterns', mins: 35 },
    ]),
    makeCourse('course-sql', 'SQL & MySQL Mastery', 'SQL', 'Relational modeling, joins, window functions, and indexing.', [
      { title: 'SELECT, JOINs & window functions', mins: 35 },
      { title: 'B-Tree indexes, ACID & transactions', mins: 40 },
    ]),
    makeCourse('course-spring', 'Spring Boot & REST APIs', 'Spring Boot', 'IoC container, REST controllers, JPA, validation & security.', [
      { title: 'IoC, Beans & Configuration profiles', mins: 30, quizQ: 'Recommended dependency injection style?', quizA: 'Constructor injection.' },
      { title: 'REST APIs, DTOs, JPA & Exception Advice', mins: 45 },
    ]),
    makeCourse('course-dsa', 'Data Structures & Algorithms', 'DSA', 'Arrays, trees, graphs, recursion & dynamic programming.', [
      { title: 'Two pointers, sliding window & hashing', mins: 45 },
      { title: 'Trees, BFS/DFS & shortest paths', mins: 50 },
    ]),
    makeCourse('course-git', 'Git & GitHub Workflows', 'Git & GitHub', 'Branching, rebasing, pull requests, and CI/CD basics.', [
      { title: 'Commits, branching & merge vs rebase', mins: 25 },
      { title: 'Pull requests, code review & GitHub Actions', mins: 30 },
    ]),
    makeCourse('course-networks', 'Computer Networks & HTTP', 'Computer Networks', 'TCP/IP, DNS, TLS, HTTP/2 & WebSockets.', [
      { title: 'DNS, TCP handshake & TLS encryption', mins: 35 },
      { title: 'HTTP caching, status codes & REST', mins: 30 },
    ]),

    // Mathematics
    makeCourse('course-arithmetic', 'Arithmetic & Number Sense', 'Arithmetic', 'Mental math, ratios, percentages & modular arithmetic.', [
      { title: 'Ratios, proportions & fast mental math', mins: 25 },
      { title: 'Prime factorization & modular arithmetic', mins: 25 },
    ]),
    makeCourse('course-algebra', 'Algebra & Linear Systems', 'Algebra', 'Equations, functions, polynomials, vectors & matrices.', [
      { title: 'Functions, quadratics & logarithms', mins: 30 },
      { title: 'Vectors, matrices & linear equations', mins: 35 },
    ]),
    makeCourse('course-geometry', 'Geometry & Spatial Reasoning', 'Geometry', 'Euclidean proofs, triangles, circles & coordinate geometry.', [
      { title: 'Triangles, congruence & circle theorems', mins: 30 },
      { title: 'Coordinate geometry & transformations', mins: 30 },
    ]),
    makeCourse('course-trig', 'Trigonometry & Wave Functions', 'Trigonometry', 'Unit circle, identities, sine/cosine waves & applications.', [
      { title: 'Unit circle, radians & trig identities', mins: 30 },
      { title: 'Harmonic motion & triangle laws', mins: 30 },
    ]),
    makeCourse('course-calculus', 'Calculus: Limits to Integrals', 'Calculus', 'Derivatives, optimization, integrals & differential equations.', [
      { title: 'Limits, derivatives & chain rule', mins: 40 },
      { title: 'Definite integrals & Fundamental Theorem', mins: 40 },
    ]),
    makeCourse('course-prob', 'Probability & Combinatorics', 'Probability', 'Counting, conditional probability & Bayes theorem.', [
      { title: 'Permutations, combinations & expectation', mins: 30 },
      { title: 'Conditional probability & Bayes rule', mins: 35 },
    ]),
    makeCourse('course-stats', 'Statistics & Data Inference', 'Statistics', 'Distributions, variance, confidence intervals & regression.', [
      { title: 'Normal distribution & standard error', mins: 30 },
      { title: 'Hypothesis testing & linear regression', mins: 35 },
    ]),

    // Science
    makeCourse('course-physics', 'Classical Mechanics & Electromagnetism', 'Physics', 'Newtonian dynamics, energy, fields, circuits & waves.', [
      { title: 'Kinematics, Newton’s laws & conservation', mins: 40 },
      { title: 'Electric fields, magnetism & Maxwell intuition', mins: 40 },
    ]),
    makeCourse('course-thermo', 'Thermodynamics & Statistical Physics', 'Thermodynamics', 'Heat, entropy, laws of thermodynamics & engines.', [
      { title: 'First & Second Laws of Thermodynamics', mins: 30 },
      { title: 'Entropy, Carnot cycle & Boltzmann intuition', mins: 35 },
    ]),
    makeCourse('course-quantum', 'Quantum Mechanics Foundations', 'Quantum Mechanics', 'Wave-particle duality, Schrödinger equation & superposition.', [
      { title: 'Photons, de Broglie waves & uncertainty', mins: 35 },
      { title: 'Wavefunctions, spin & quantum states', mins: 40 },
    ]),
    makeCourse('course-relativity', 'Special & General Relativity', 'Relativity', 'Spacetime, time dilation, Lorentz transforms & gravity.', [
      { title: 'Constancy of light & time dilation', mins: 30 },
      { title: 'Curved spacetime & equivalence principle', mins: 35 },
    ]),
    makeCourse('course-astronomy', 'Astronomy & Observational Sky', 'Astronomy', 'Solar system, exoplanets, telescopes & stellar spectra.', [
      { title: 'Orbital mechanics & planetary systems', mins: 30 },
      { title: 'HR diagram & stellar evolution', mins: 35 },
    ]),
    makeCourse('course-cosmology', 'Cosmology & Cosmic Evolution', 'Cosmology', 'Big Bang, CMB, dark matter, dark energy & expansion.', [
      { title: 'Hubble expansion & cosmic microwave background', mins: 35 },
      { title: 'Dark matter, dark energy & cosmic web', mins: 35 },
    ]),

    // Other Disciplines
    makeCourse('course-english', 'English Fluency, Writing & Speaking', 'English', 'Grammar precision, structured writing & confident speaking.', [
      { title: 'Active voice & sentence architecture', mins: 25 },
      { title: 'Structured essays & speaking drills', mins: 30 },
    ]),
    makeCourse('course-psychology', 'Applied Psychology & Habit Science', 'Psychology', 'Cognitive biases, attention, motivation & behavior design.', [
      { title: 'Habit loops & overcoming procrastination', mins: 25 },
      { title: 'Cognitive biases & emotional regulation', mins: 25 },
    ]),
    makeCourse('course-history', 'World History: Ancient to Modern', 'History', 'Civilizations, scientific revolutions & modern institutions.', [
      { title: 'Classical empires & trade networks', mins: 30 },
      { title: 'Scientific & industrial revolutions', mins: 35 },
    ]),
    makeCourse('course-archaeology', 'Archaeology & Human Origins', 'Archaeology', 'Excavation methods, dating techniques & ancient sites.', [
      { title: 'Stratigraphy, radiocarbon dating & artifacts', mins: 25 },
      { title: 'Early human settlements & bronze age', mins: 30 },
    ]),
    makeCourse('course-economics', 'Economics & Markets', 'Economics', 'Supply & demand, incentives, inflation & macro policy.', [
      { title: 'Opportunity cost & market equilibrium', mins: 30 },
      { title: 'Monetary policy, growth & trade', mins: 30 },
    ]),
    makeCourse('course-finance', 'Personal Finance & Investing', 'Finance', 'Cashflow, compounding, index funds & risk management.', [
      { title: 'Budgeting, emergency reserves & compounding', mins: 25 },
      { title: 'Asset allocation & long-term investing', mins: 30 },
    ]),
    makeCourse('course-critical', 'Critical Thinking & Mental Models', 'Critical Thinking', 'First principles, logic, inversion & clear decisions.', [
      { title: 'First principles & probabilistic thinking', mins: 25 },
      { title: 'Logical fallacies & structured debate', mins: 25 },
    ]),
  ];
}
