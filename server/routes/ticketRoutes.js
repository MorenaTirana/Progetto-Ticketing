const express = require('express');
const router = express.Router();
const {
  createTicket,
  getTickets,
  getTicket,
  updateTicket,
  deleteTicket,
  getTicketHistory,
  getDashboardStats,
  submitFeedback,
  autoAssignTicket,
  getOperators
} = require('../controllers/ticketController');
const { protect, operatorOnly } = require('../middleware/authMiddleware');

// Route specifiche PRIMA di quelle con :id
router.get('/dashboard/stats', protect, operatorOnly, getDashboardStats);
router.get('/operators', protect, operatorOnly, getOperators);

// Route CRUD base
router.route('/')
  .get(protect, getTickets)
  .post(protect, createTicket);

router.route('/:id')
  .get(protect, getTicket)
  .put(protect, updateTicket)
  .delete(protect, deleteTicket);

// Route aggiuntive per singolo ticket
router.get('/:id/history', protect, getTicketHistory);
router.post('/:id/feedback', protect, submitFeedback);
router.post('/:id/auto-assign', protect, operatorOnly, autoAssignTicket);

module.exports = router;
