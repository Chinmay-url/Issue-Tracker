const router = require('express').Router();
const c = require('../controllers/issueController');
const validateId = require('../middleware/validateId');

router.get('/stats', c.getStats); // must come before /:id
router.route('/').get(c.getIssues).post(c.createIssue);
router.route('/:id').get(validateId, c.getIssue).put(validateId, c.updateIssue).delete(validateId, c.deleteIssue);

module.exports = router;
