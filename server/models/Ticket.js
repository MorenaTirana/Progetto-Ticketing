const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Il titolo è obbligatorio'],
    trim: true,
    maxlength: [100, 'Il titolo non può superare i 100 caratteri']
  },
  description: {
    type: String,
    required: [true, 'La descrizione è obbligatoria'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'La categoria è obbligatoria'],
    enum: {
      values: ['technical', 'billing', 'general', 'sales', 'other'],
      message: 'Categoria non valida'
    }
  },
  priority: {
    type: String,
    required: true,
    enum: {
      values: ['low', 'medium', 'high', 'urgent'],
      message: 'Priorità non valida'
    },
    default: 'medium'
  },
  status: {
    type: String,
    enum: {
      values: ['open', 'in_progress', 'resolved', 'closed'],
      message: 'Stato non valido'
    },
    default: 'open'
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: 500
    },
    isResolved: {
      type: Boolean
    },
    submittedAt: {
      type: Date
    }
  }
}, {
  timestamps: true
});

// Indici per query efficienti
ticketSchema.index({ user: 1, status: 1 });
ticketSchema.index({ assignedTo: 1, status: 1 });
ticketSchema.index({ priority: 1, status: 1 });
ticketSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Ticket', ticketSchema);
