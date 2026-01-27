/**
 * Job Description Parser
 * 
 * Deterministic parsing module that extracts skills from raw job descriptions.
 * 
 * Usage:
 *   const { parseJobDescription } = require('./utils/jobParser');
 *   const result = parseJobDescription("Looking for a React and Node.js developer...");
 *   // { techSkills: ['React', 'Node.js'], generalSkills: [] }
 */

const skillsCatalog = require('../data/skillsCatalog');

// Categories considered "technical"
const TECH_CATEGORIES = [
  'Programming Languages',
  'Frontend Development',
  'Backend & APIs',
  'Databases & Data',
  'Cloud',
  'DevOps & Infrastructure',
  'Testing & Quality',
  'Architecture',
  'Security & Best Practices',
  'Tools & Collaboration'
];

/**
 * Normalizes text for matching:
 * - Converts to lowercase
 * - Strips punctuation (keeps alphanumeric, spaces, and common tech chars like . and #)
 * - Collapses multiple spaces
 * 
 * @param {string} text - Raw text to normalize
 * @returns {string} - Normalized text
 */
function normalizeText(text) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  return text
    .toLowerCase()
    // Replace punctuation with spaces (keep . for things like Node.js, # for C#)
    .replace(/[^\w\s.#+-]/g, ' ')
    // Collapse multiple spaces
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Skill aliases map - maps common variations to canonical skill names
 * Used to match variations like "REST API" → "REST APIs", "AngularJS" → "Angular"
 */
const skillAliases = {
  'rest api': 'REST APIs',
  'restapis': 'REST APIs',
  'html5': 'HTML',
  'css3': 'CSS',
  'angularjs': 'Angular',
  'react.js': 'React',
  'reactjs': 'React',
  'nodejs': 'Node.js',
  'node js': 'Node.js',
  'typescript': 'TypeScript',
  'javascript': 'JavaScript',
  'ci/cd': 'CI/CD',
  'continuous integration': 'CI/CD',
  'continuous deployment': 'CI/CD',
  'git': 'Git',
  'github': 'GitHub',
  'gitlab': 'GitLab',
};

/**
 * Normalizes a skill name for matching
 * 
 * @param {string} skillName - Skill name from catalog
 * @returns {string} - Normalized skill name
 */
function normalizeSkillName(skillName) {
  return skillName.toLowerCase().trim();
}

/**
 * Checks if a skill is mentioned in normalized text
 * Uses improved word boundary matching that handles version numbers and suffixes
 * 
 * @param {string} normalizedText - Normalized job description
 * @param {string} skillName - Skill name to search for
 * @returns {boolean} - Whether the skill was found
 */
function skillMatchesText(normalizedText, skillName) {
  const normalizedSkill = normalizeSkillName(skillName);
  
  // First, check if any aliases match
  // If text contains an alias that maps to this skill name, it's a match
  for (const [alias, canonicalName] of Object.entries(skillAliases)) {
    if (normalizeSkillName(canonicalName) === normalizedSkill) {
      // Check if the alias appears in the text with word boundaries
      const aliasPattern = new RegExp(`(^|\\s|\\b)${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|\\b|$)`, 'i');
      if (aliasPattern.test(normalizedText)) {
        return true;
      }
    }
  }
  
  // Escape special regex characters in skill name
  const escapedSkill = normalizedSkill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  
  // Improved matching pattern:
  // - Word boundaries at start (^|\s|\b)
  // - Skill name
  // - Word boundaries OR version numbers/suffixes at end (\s|\b|$|[0-9]|js|jsx|ts|tsx)
  // This handles: HTML5, CSS3, AngularJS, React.js, etc.
  const pattern = new RegExp(
    `(^|\\s|\\b)${escapedSkill}(\\s|\\b|$|[0-9]+|js|jsx|ts|tsx|\\s)`, 
    'i'
  );
  
  return pattern.test(normalizedText);
}

/**
 * Determines if a category is technical
 * 
 * @param {string} category - Category name
 * @returns {boolean} - True if technical, false if general/soft
 */
function isTechCategory(category) {
  return TECH_CATEGORIES.some(
    tech => tech.toLowerCase() === category.toLowerCase()
  );
}

/**
 * Parses a job description and extracts matching skills from the catalog
 * 
 * @param {string} rawText - Raw job description text
 * @returns {{ techSkills: string[], generalSkills: string[] }} - Categorized skills
 */
function parseJobDescription(rawText) {
  const normalizedText = normalizeText(rawText);
  
  const techSkills = [];
  const generalSkills = [];

  for (const skill of skillsCatalog) {
    if (skillMatchesText(normalizedText, skill.name)) {
      if (isTechCategory(skill.category)) {
        techSkills.push(skill.name);
      } else {
        generalSkills.push(skill.name);
      }
    }
  }

  // Sort alphabetically for deterministic output
  techSkills.sort();
  generalSkills.sort();

  return {
    techSkills,
    generalSkills,
  };
}

module.exports = {
  parseJobDescription,
  normalizeText,
  isTechCategory,
  // Exported for testing
  skillMatchesText,
  normalizeSkillName,
};

