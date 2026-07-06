const mongoose = require('mongoose');

const ticketHistorySchema = new mongoose.Schema({
  ticket: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket',
    required: true
  },
  field: {
    type: String,
    required: true,
    enum: ['status', 'priority', 'assignedTo', 'created']
  },
  oldValue: {
    type: String,
    default: null
  },
  newValue: {
    type: String,
    required: true
  },
  changedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indice per recuperare lo storico di un ticket
ticketHistorySchema.index({ ticket: 1, createdAt: -1 });

module.exports = mongoose.model('TicketHistory', ticketHistorySchema);
