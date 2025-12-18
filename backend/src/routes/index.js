const express = require('express');
const { healthCheck } = require('../controllers/healthController');
const { createJob } = require('../controllers/jobController');
const { createProfile } = require('../controllers/profileController');
const { runAnalysis } = require('../controllers/analysisController');

const router = express.Router();

router.get('/health', healthCheck);

// POST /api/jobs
router.post('/jobs', createJob);

// POST /api/profiles
router.post('/profiles', createProfile);

// POST /api/analyze
router.post('/analyze', runAnalysis);

module.exports = router;


