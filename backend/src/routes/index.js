const express = require('express');
const { healthCheck } = require('../controllers/healthController');
const { createJob } = require('../controllers/jobController');
const { createProfile, getProfile, updateProfile } = require('../controllers/profileController');
const { 
  runAnalysis, 
  getUserAnalyses, 
  saveAnalysis, 
  unsaveAnalysis, 
  getSavedAnalyses,
  getAnalysisById,
  deleteAnalysis
} = require('../controllers/analysisController');
const { getSkills } = require('../controllers/skillsController');
const { signup, signin, getCurrentUser } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Health check (public)
router.get('/health', healthCheck);

// Authentication routes (public)
router.post('/auth/signup', signup);
router.post('/auth/signin', signin);
router.get('/auth/me', authenticate, getCurrentUser);

// Public routes
router.get('/skills', getSkills);

// Protected routes (require authentication)
router.post('/jobs', authenticate, createJob);
router.post('/profiles', authenticate, createProfile);
router.get('/profiles/me', authenticate, getProfile);
router.put('/profiles/me', authenticate, updateProfile);
router.post('/analyze', authenticate, runAnalysis);
router.get('/analyze/saved', authenticate, getSavedAnalyses); // Must come before /analyze/:id
router.get('/analyze', authenticate, getUserAnalyses);
router.get('/analyze/:id', authenticate, getAnalysisById);
router.post('/analyze/:id/save', authenticate, saveAnalysis);
router.delete('/analyze/:id/save', authenticate, unsaveAnalysis);
router.delete('/analyze/:id', authenticate, deleteAnalysis);

module.exports = router;


