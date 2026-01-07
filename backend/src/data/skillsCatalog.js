/**
 * Skills Catalog - Seed Data
 * 
 * Each skill has:
 *   - name: string
 *   - category: string (Frontend, Backend, DevOps, Soft Skills, etc.)
 *   - importance: number (1-5, where 5 is most important)
 * 
 * Easy to extend: just add more objects to the array below.
 */

const skillsCatalog = [
  // Frontend
  { name: 'JavaScript', category: 'Frontend', importance: 5 },
  { name: 'React', category: 'Frontend', importance: 5 },
  { name: 'HTML', category: 'Frontend', importance: 5 },
  { name: 'CSS', category: 'Frontend', importance: 4 },
  { name: 'TypeScript', category: 'Frontend', importance: 4 },
  { name: 'Next.js', category: 'Frontend', importance: 4 },
  { name: 'Tailwind CSS', category: 'Frontend', importance: 3 },

  // Backend
  { name: 'Node.js', category: 'Backend', importance: 5 },
  { name: 'Python', category: 'Backend', importance: 4 },
  { name: 'SQL', category: 'Backend', importance: 5 },
  { name: 'PostgreSQL', category: 'Backend', importance: 5 },
  { name: 'REST APIs', category: 'Backend', importance: 4 },

  // Testing
  { name: 'Jest', category: 'Testing', importance: 4 },
  { name: 'React Testing Library', category: 'Testing', importance: 4 },
  { name: 'Cypress', category: 'Testing', importance: 3 },

  // DevOps/Tools
  { name: 'Git', category: 'Tools', importance: 5 },
  { name: 'Docker', category: 'DevOps', importance: 4 },
  { name: 'CI/CD', category: 'DevOps', importance: 3 },

  // Soft Skills
  { name: 'Communication', category: 'Soft Skills', importance: 5 },
  { name: 'Problem Solving', category: 'Soft Skills', importance: 5 },
  { name: 'Teamwork', category: 'Soft Skills', importance: 4 },
  { name: 'Time Management', category: 'Soft Skills', importance: 3 },
];

module.exports = skillsCatalog;

