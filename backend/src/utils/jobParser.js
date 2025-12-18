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
const TECH_CATEGORIES = ['Frontend', 'Backend', 'DevOps', 'Database', 'Cloud', 'Mobile'];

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
 * Uses word boundary matching to avoid partial matches
 * 
 * @param {string} normalizedText - Normalized job description
 * @param {string} skillName - Skill name to search for
 * @returns {boolean} - Whether the skill was found
 */
function skillMatchesText(normalizedText, skillName) {
  const normalizedSkill = normalizeSkillName(skillName);
  
  // Escape special regex characters in skill name
  const escapedSkill = normalizedSkill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  
  // Match as whole word (with word boundaries)
  // Use \b for word boundaries, but also handle . and # in skill names
  const pattern = new RegExp(`(^|\\s|\\b)${escapedSkill}(\\s|\\b|$)`, 'i');
  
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

