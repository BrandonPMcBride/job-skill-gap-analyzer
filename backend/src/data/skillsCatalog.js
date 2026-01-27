/**
 * Skills Catalog - Seed Data
 * 
 * Each skill has:
 *   - name: string
 *   - category: string (Programming Languages, Frontend Development, Backend & APIs, etc.)
 *   - importance: number (1-5, where 5 is most important)
 * 
 * Easy to extend: just add more objects to the array below.
 */

const skillsCatalog = [
  // Programming Languages
  { name: 'JavaScript', category: 'Programming Languages', importance: 5 },
  { name: 'TypeScript', category: 'Programming Languages', importance: 5 },
  { name: 'Python', category: 'Programming Languages', importance: 5 },
  { name: 'Java', category: 'Programming Languages', importance: 5 },
  { name: 'C#', category: 'Programming Languages', importance: 4 },
  { name: 'Go', category: 'Programming Languages', importance: 4 },
  { name: 'Rust', category: 'Programming Languages', importance: 3 },
  { name: 'PHP', category: 'Programming Languages', importance: 4 },
  { name: 'Ruby', category: 'Programming Languages', importance: 3 },
  { name: 'SQL', category: 'Programming Languages', importance: 5 },
  { name: 'Bash', category: 'Programming Languages', importance: 3 },

  // Frontend Development
  { name: 'HTML', category: 'Frontend Development', importance: 5 },
  { name: 'CSS', category: 'Frontend Development', importance: 5 },
  { name: 'React', category: 'Frontend Development', importance: 5 },
  { name: 'Next.js', category: 'Frontend Development', importance: 4 },
  { name: 'Vue.js', category: 'Frontend Development', importance: 4 },
  { name: 'Angular', category: 'Frontend Development', importance: 4 },
  { name: 'Tailwind CSS', category: 'Frontend Development', importance: 4 },
  { name: 'Bootstrap', category: 'Frontend Development', importance: 3 },
  { name: 'Sass', category: 'Frontend Development', importance: 3 },
  { name: 'Redux', category: 'Frontend Development', importance: 4 },
  { name: 'Zustand', category: 'Frontend Development', importance: 3 },
  { name: 'Context API', category: 'Frontend Development', importance: 4 },
  { name: 'Responsive Design', category: 'Frontend Development', importance: 5 },
  { name: 'Accessibility', category: 'Frontend Development', importance: 4 },
  { name: 'Mobile-First Design', category: 'Frontend Development', importance: 4 },
  { name: 'Cross-Browser Compatibility', category: 'Frontend Development', importance: 4 },

  // Backend & APIs
  { name: 'REST APIs', category: 'Backend & APIs', importance: 5 },
  { name: 'GraphQL', category: 'Backend & APIs', importance: 4 },
  { name: 'Node.js', category: 'Backend & APIs', importance: 5 },
  { name: 'Express.js', category: 'Backend & APIs', importance: 5 },
  { name: 'NestJS', category: 'Backend & APIs', importance: 4 },
  { name: 'Django', category: 'Backend & APIs', importance: 4 },
  { name: 'Flask', category: 'Backend & APIs', importance: 4 },
  { name: 'Spring Boot', category: 'Backend & APIs', importance: 4 },
  { name: 'ASP.NET', category: 'Backend & APIs', importance: 4 },
  { name: 'Authentication', category: 'Backend & APIs', importance: 5 },
  { name: 'Authorization', category: 'Backend & APIs', importance: 5 },
  { name: 'JWT', category: 'Backend & APIs', importance: 4 },
  { name: 'OAuth', category: 'Backend & APIs', importance: 4 },
  { name: 'Session Management', category: 'Backend & APIs', importance: 4 },
  { name: 'API Design', category: 'Backend & APIs', importance: 4 },
  { name: 'WebSockets', category: 'Backend & APIs', importance: 3 },

  // Databases & Data
  { name: 'PostgreSQL', category: 'Databases & Data', importance: 5 },
  { name: 'MySQL', category: 'Databases & Data', importance: 5 },
  { name: 'SQLite', category: 'Databases & Data', importance: 4 },
  { name: 'MongoDB', category: 'Databases & Data', importance: 4 },
  { name: 'Redis', category: 'Databases & Data', importance: 4 },
  { name: 'Prisma', category: 'Databases & Data', importance: 4 },
  { name: 'Sequelize', category: 'Databases & Data', importance: 3 },
  { name: 'TypeORM', category: 'Databases & Data', importance: 3 },
  { name: 'Mongoose', category: 'Databases & Data', importance: 3 },
  { name: 'Database Design', category: 'Databases & Data', importance: 5 },
  { name: 'Data Modeling', category: 'Databases & Data', importance: 4 },
  { name: 'Indexing', category: 'Databases & Data', importance: 4 },
  { name: 'Query Optimization', category: 'Databases & Data', importance: 4 },

  // Cloud
  { name: 'Cloud Computing', category: 'Cloud', importance: 4 },
  { name: 'AWS', category: 'Cloud', importance: 5 },
  { name: 'Azure', category: 'Cloud', importance: 4 },
  { name: 'Google Cloud Platform', category: 'Cloud', importance: 4 },
  { name: 'EC2', category: 'Cloud', importance: 4 },
  { name: 'S3', category: 'Cloud', importance: 4 },
  { name: 'Lambda', category: 'Cloud', importance: 4 },
  { name: 'RDS', category: 'Cloud', importance: 4 },

  // DevOps & Infrastructure
  { name: 'Docker', category: 'DevOps & Infrastructure', importance: 5 },
  { name: 'Kubernetes', category: 'DevOps & Infrastructure', importance: 4 },
  { name: 'CI/CD', category: 'DevOps & Infrastructure', importance: 5 },
  { name: 'GitHub Actions', category: 'DevOps & Infrastructure', importance: 4 },
  { name: 'GitLab CI', category: 'DevOps & Infrastructure', importance: 3 },
  { name: 'Jenkins', category: 'DevOps & Infrastructure', importance: 4 },
  { name: 'Linux', category: 'DevOps & Infrastructure', importance: 4 },
  { name: 'Nginx', category: 'DevOps & Infrastructure', importance: 4 },
  { name: 'Apache', category: 'DevOps & Infrastructure', importance: 3 },
  { name: 'Vercel', category: 'DevOps & Infrastructure', importance: 3 },
  { name: 'Netlify', category: 'DevOps & Infrastructure', importance: 3 },
  { name: 'Render', category: 'DevOps & Infrastructure', importance: 3 },
  { name: 'Fly.io', category: 'DevOps & Infrastructure', importance: 3 },
  { name: 'Infrastructure as Code', category: 'DevOps & Infrastructure', importance: 4 },
  { name: 'Terraform', category: 'DevOps & Infrastructure', importance: 4 },

  // Testing & Quality
  { name: 'Unit Testing', category: 'Testing & Quality', importance: 5 },
  { name: 'Integration Testing', category: 'Testing & Quality', importance: 4 },
  { name: 'End-to-End Testing', category: 'Testing & Quality', importance: 4 },
  { name: 'Jest', category: 'Testing & Quality', importance: 5 },
  { name: 'Vitest', category: 'Testing & Quality', importance: 3 },
  { name: 'Mocha', category: 'Testing & Quality', importance: 3 },
  { name: 'Cypress', category: 'Testing & Quality', importance: 4 },
  { name: 'Playwright', category: 'Testing & Quality', importance: 4 },
  { name: 'Testing Best Practices', category: 'Testing & Quality', importance: 4 },
  { name: 'Debugging', category: 'Testing & Quality', importance: 5 },
  { name: 'Logging', category: 'Testing & Quality', importance: 4 },
  { name: 'Monitoring', category: 'Testing & Quality', importance: 4 },
  { name: 'Error Handling', category: 'Testing & Quality', importance: 5 },

  // Architecture
  { name: 'Software Architecture', category: 'Architecture', importance: 5 },
  { name: 'MVC', category: 'Architecture', importance: 4 },
  { name: 'Microservices', category: 'Architecture', importance: 4 },
  { name: 'Monolithic Architecture', category: 'Architecture', importance: 3 },
  { name: 'Clean Architecture', category: 'Architecture', importance: 4 },
  { name: 'Design Patterns', category: 'Architecture', importance: 4 },
  { name: 'SOLID Principles', category: 'Architecture', importance: 4 },
  { name: 'Performance Optimization', category: 'Architecture', importance: 5 },
  { name: 'Scalability', category: 'Architecture', importance: 4 },

  // Security & Best Practices
  { name: 'Security Best Practices', category: 'Security & Best Practices', importance: 5 },
  { name: 'OWASP Top 10', category: 'Security & Best Practices', importance: 4 },
  { name: 'Input Validation', category: 'Security & Best Practices', importance: 5 },
  { name: 'Password Hashing', category: 'Security & Best Practices', importance: 5 },
  { name: 'HTTPS', category: 'Security & Best Practices', importance: 5 },
  { name: 'CORS', category: 'Security & Best Practices', importance: 4 },
  { name: 'Rate Limiting', category: 'Security & Best Practices', importance: 4 },

  // Tools & Collaboration
  { name: 'Git', category: 'Tools & Collaboration', importance: 5 },
  { name: 'GitHub', category: 'Tools & Collaboration', importance: 5 },
  { name: 'GitLab', category: 'Tools & Collaboration', importance: 4 },
  { name: 'Version Control', category: 'Tools & Collaboration', importance: 5 },
  { name: 'Pull Requests', category: 'Tools & Collaboration', importance: 5 },
  { name: 'Code Reviews', category: 'Tools & Collaboration', importance: 5 },
  { name: 'Agile', category: 'Tools & Collaboration', importance: 4 },
  { name: 'Scrum', category: 'Tools & Collaboration', importance: 4 },
  { name: 'Jira', category: 'Tools & Collaboration', importance: 3 },
  { name: 'Documentation', category: 'Tools & Collaboration', importance: 5 },
  { name: 'Postman', category: 'Tools & Collaboration', importance: 4 },
  { name: 'Swagger', category: 'Tools & Collaboration', importance: 3 },
  { name: 'OpenAPI', category: 'Tools & Collaboration', importance: 3 },
  { name: 'npm', category: 'Tools & Collaboration', importance: 5 },
  { name: 'yarn', category: 'Tools & Collaboration', importance: 4 },
  { name: 'pnpm', category: 'Tools & Collaboration', importance: 3 },
  { name: 'Build Tools', category: 'Tools & Collaboration', importance: 4 },
  { name: 'Webpack', category: 'Tools & Collaboration', importance: 4 },
  { name: 'Vite', category: 'Tools & Collaboration', importance: 4 },
  { name: 'Babel', category: 'Tools & Collaboration', importance: 3 },
  { name: 'ESLint', category: 'Tools & Collaboration', importance: 4 },
  { name: 'Prettier', category: 'Tools & Collaboration', importance: 4 },
  { name: 'Environment Variables', category: 'Tools & Collaboration', importance: 4 },
  { name: 'Configuration Management', category: 'Tools & Collaboration', importance: 4 },
  { name: 'React Native', category: 'Tools & Collaboration', importance: 4 },
  { name: 'Basic Networking', category: 'Tools & Collaboration', importance: 3 },
  { name: 'HTTP', category: 'Tools & Collaboration', importance: 5 },
  { name: 'DNS', category: 'Tools & Collaboration', importance: 3 },
  { name: 'TCP/IP', category: 'Tools & Collaboration', importance: 3 },
];

module.exports = skillsCatalog;
