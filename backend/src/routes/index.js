const express = require('express');
const { healthCheck } = require('../controllers/healthController');
const { createJob } = require('../controllers/jobController');
const { createProfile } = require('../controllers/profileController');
const { runAnalysis } = require('../controllers/analysisController');
const { getSkills } = require('../controllers/skillsController');

const router = express.Router();

router.get('/health', healthCheck);

// GET /api/skills
router.get('/skills', getSkills);

// POST /api/jobs
router.post('/jobs', createJob);

// POST /api/profiles
router.post('/profiles', createProfile);

// POST /api/analyze
router.post('/analyze', runAnalysis);

module.exports = router;


