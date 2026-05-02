const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const {
  getPatientProfile,
  updatePatientProfile,
  addConsultation,
  getAIAnalysis,
  checkDuplicateTest
} = require('../controllers/patientController');

const router = express.Router();

// Debug middleware - log all requests
router.use((req, res, next) => {
  console.log(`[Patient Route] ${req.method} ${req.url}`);
  console.log('Headers:', req.headers.authorization);
  next();
});

// All patient routes require authentication
router.use(verifyToken);
router.use(authorizeRoles('patient'));

router.get('/me', getPatientProfile);
router.get('/ai-analysis', getAIAnalysis);
router.put('/update', updatePatientProfile);
router.post('/consultation', addConsultation);
router.post('/check-duplicate-test', checkDuplicateTest);

module.exports = router;
