const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');
const politicianController = require('../controllers/politicianController');

// Apply auth middleware to all routes
router.use(authMiddleware);

// Get all politicians with filters
router.get('/', politicianController.getAllPoliticians);

// Get single politician
router.get('/:id', politicianController.getPolitician);

// Add new politician with file uploads
router.post('/',
  upload.fields([
    { name: 'profilePic', maxCount: 1 },
    { name: 'footerImage', maxCount: 1 }
  ]),
  politicianController.createPolitician
);

// Update politician
router.put('/:id',
  upload.fields([
    { name: 'profilePic', maxCount: 1 },
    { name: 'footerImage', maxCount: 1 }
  ]),
  politicianController.updatePolitician
);

// Delete politician
router.delete('/:id', politicianController.deletePolitician);

// Bulk operations
router.post('/bulk/select', politicianController.bulkSelectPoliticians);

module.exports = router;