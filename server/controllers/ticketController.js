const Ticket = require('../models/Ticket');
const TicketHistory = require('../models/TicketHistory');
const User = require('../models/User');

// Helper per registrare modifiche nello storico
const logChange = async (ticketId, field, oldValue, newValue, userId) => {
  if (String(oldValue) !== String(newValue)) {
    await TicketHistory.create({
      ticket: ticketId,
      field,
      oldValue: oldValue ? String(oldValue) : null,
      newValue: String(newValue),
      changedBy: userId
    });
  }
};

// @desc    Crea un nuovo ticket
// @route   POST /api/tickets
// @access  Private
const createTicket = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    const ticket = await Ticket.create({
      title,
      description,
      category,
      priority: priority || 'medium',
      user: req.user._id
    });

    // Log creazione nello storico
    await TicketHistory.create({
      ticket: ticket._id,
      field: 'created',
      oldValue: null,
      newValue: 'Ticket creato',
      changedBy: req.user._id
    });

    await ticket.populate('user', 'name email');

    res.status(201).json({
      success: true,
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Ottieni tutti i ticket (con filtri)
// @route   GET /api/tickets
// @access  Private
const getTickets = async (req, res) => {
  try {
    const { status, priority, category, assignedTo, myAssigned } = req.query;

    let filter = {};

    // Filtri opzionali
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;
    if (assignedTo) filter.assignedTo = assignedTo;

    // Se utente normale, mostra solo i suoi ticket
    if (req.user.role === 'user') {
      filter.user = req.user._id;
    } else if (myAssigned === 'true') {
      // Operatore vuole vedere solo i ticket assegnati a lui
      filter.assignedTo = req.user._id;
    }

    const tickets = await Ticket.find(filter)
      .populate('user', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Ottieni un singolo ticket
// @route   GET /api/tickets/:id
// @access  Private
const getTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('user', 'name email')
      .populate('assignedTo', 'name email');

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket non trovato'
      });
    }

    // Verifica autorizzazione
    if (req.user.role === 'user' && ticket.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorizzato a visualizzare questo ticket'
      });
    }

    res.status(200).json({
      success: true,
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Aggiorna un ticket
// @route   PUT /api/tickets/:id
// @access  Private
const updateTicket = async (req, res) => {
  try {
    const { status, priority, assignedTo, title, description } = req.body;

    let ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket non trovato'
      });
    }

    // Verifica autorizzazione
    const isOwner = ticket.user.toString() === req.user._id.toString();
    const isOperator = req.user.role === 'operator';

    if (!isOwner && !isOperator) {
      return res.status(403).json({
        success: false,
        message: 'Non autorizzato a modificare questo ticket'
      });
    }

    // Log delle modifiche
    if (status && status !== ticket.status) {
      await logChange(ticket._id, 'status', ticket.status, status, req.user._id);
      ticket.status = status;
    }

    if (priority && priority !== ticket.priority) {
      await logChange(ticket._id, 'priority', ticket.priority, priority, req.user._id);
      ticket.priority = priority;
    }

    if (assignedTo !== undefined) {
      const oldAssigned = ticket.assignedTo ? ticket.assignedTo.toString() : null;
      const newAssigned = assignedTo || null;
      if (oldAssigned !== newAssigned) {
        // Recupera il nome dell'operatore per lo storico
        let newAssignedName = 'Nessuno';
        if (newAssigned) {
          const assignedUser = await User.findById(newAssigned);
          newAssignedName = assignedUser ? assignedUser.name : newAssigned;
        }
        let oldAssignedName = 'Nessuno';
        if (oldAssigned) {
          const oldUser = await User.findById(oldAssigned);
          oldAssignedName = oldUser ? oldUser.name : oldAssigned;
        }
        await logChange(ticket._id, 'assignedTo', oldAssignedName, newAssignedName, req.user._id);
        ticket.assignedTo = newAssigned;
      }
    }

    // Aggiornamenti base (solo owner)
    if (isOwner) {
      if (title) ticket.title = title;
      if (description) ticket.description = description;
    }

    await ticket.save();

    ticket = await Ticket.findById(req.params.id)
      .populate('user', 'name email')
      .populate('assignedTo', 'name email');

    res.status(200).json({
      success: true,
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Elimina un ticket
// @route   DELETE /api/tickets/:id
// @access  Private
const deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket non trovato'
      });
    }

    // Solo owner o operator possono eliminare
    const isOwner = ticket.user.toString() === req.user._id.toString();
    const isOperator = req.user.role === 'operator';

    if (!isOwner && !isOperator) {
      return res.status(403).json({
        success: false,
        message: 'Non autorizzato a eliminare questo ticket'
      });
    }

    // Elimina anche lo storico associato
    await TicketHistory.deleteMany({ ticket: ticket._id });
    await ticket.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Ticket eliminato'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Ottieni storico modifiche di un ticket
// @route   GET /api/tickets/:id/history
// @access  Private
const getTicketHistory = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket non trovato'
      });
    }

    const history = await TicketHistory.find({ ticket: req.params.id })
      .populate('changedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: history
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Dashboard operatore con statistiche
// @route   GET /api/tickets/dashboard/stats
// @access  Private (Operator)
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    // Conteggi paralleli per performance
    const [
      totalOpen,
      totalInProgress,
      totalResolved,
      totalClosed,
      totalUrgent,
      totalHighPriority,
      myAssigned,
      unassigned
    ] = await Promise.all([
      Ticket.countDocuments({ status: 'open' }),
      Ticket.countDocuments({ status: 'in_progress' }),
      Ticket.countDocuments({ status: 'resolved' }),
      Ticket.countDocuments({ status: 'closed' }),
      Ticket.countDocuments({ priority: 'urgent', status: { $nin: ['closed', 'resolved'] } }),
      Ticket.countDocuments({ priority: 'high', status: { $nin: ['closed', 'resolved'] } }),
      Ticket.countDocuments({ assignedTo: userId, status: { $nin: ['closed'] } }),
      Ticket.countDocuments({ assignedTo: null, status: 'open' })
    ]);

    // Ticket urgenti non assegnati
    const urgentUnassigned = await Ticket.find({
      priority: { $in: ['urgent', 'high'] },
      assignedTo: null,
      status: 'open'
    })
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // Ticket assegnati all'operatore corrente
    const myTickets = await Ticket.find({
      assignedTo: userId,
      status: { $nin: ['closed'] }
    })
      .populate('user', 'name email')
      .sort({ priority: -1, createdAt: -1 })
      .limit(10);

    // Ticket recenti
    const recentTickets = await Ticket.find({ status: 'open' })
      .populate('user', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          open: totalOpen,
          inProgress: totalInProgress,
          resolved: totalResolved,
          closed: totalClosed,
          urgent: totalUrgent,
          highPriority: totalHighPriority,
          myAssigned,
          unassigned
        },
        urgentUnassigned,
        myTickets,
        recentTickets
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Invia feedback su un ticket
// @route   POST /api/tickets/:id/feedback
// @access  Private (Owner del ticket)
const submitFeedback = async (req, res) => {
  try {
    const { rating, comment, isResolved } = req.body;

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket non trovato'
      });
    }

    // Solo il creatore del ticket può lasciare feedback
    if (ticket.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorizzato a lasciare feedback su questo ticket'
      });
    }

    // Il ticket deve essere resolved o closed
    if (!['resolved', 'closed'].includes(ticket.status)) {
      return res.status(400).json({
        success: false,
        message: 'Puoi lasciare feedback solo su ticket risolti o chiusi'
      });
    }

    // Verifica che non sia già stato dato feedback
    if (ticket.feedback && ticket.feedback.rating) {
      return res.status(400).json({
        success: false,
        message: 'Hai già lasciato un feedback per questo ticket'
      });
    }

    // Valida rating
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'La valutazione deve essere tra 1 e 5'
      });
    }

    ticket.feedback = {
      rating,
      comment: comment || '',
      isResolved: isResolved !== undefined ? isResolved : true,
      submittedAt: new Date()
    };

    await ticket.save();

    res.status(200).json({
      success: true,
      message: 'Feedback inviato con successo',
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Assegna automaticamente un ticket all'operatore meno occupato
// @route   POST /api/tickets/:id/auto-assign
// @access  Private (Operator)
const autoAssignTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket non trovato'
      });
    }

    // Trova tutti gli operatori
    const operators = await User.find({ role: 'operator' });

    if (operators.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Nessun operatore disponibile'
      });
    }

    // Conta i ticket assegnati a ciascun operatore
    const operatorLoads = await Promise.all(
      operators.map(async (op) => ({
        operator: op,
        count: await Ticket.countDocuments({
          assignedTo: op._id,
          status: { $nin: ['closed', 'resolved'] }
        })
      }))
    );

    // Ordina per carico e prendi quello con meno ticket
    operatorLoads.sort((a, b) => a.count - b.count);
    const leastBusy = operatorLoads[0].operator;

    // Log della modifica
    const oldAssigned = ticket.assignedTo ? ticket.assignedTo.toString() : null;
    if (oldAssigned) {
      const oldUser = await User.findById(oldAssigned);
      await logChange(ticket._id, 'assignedTo', oldUser?.name || 'Nessuno', leastBusy.name, req.user._id);
    } else {
      await logChange(ticket._id, 'assignedTo', 'Nessuno', leastBusy.name, req.user._id);
    }

    ticket.assignedTo = leastBusy._id;
    await ticket.save();

    const updatedTicket = await Ticket.findById(req.params.id)
      .populate('user', 'name email')
      .populate('assignedTo', 'name email');

    res.status(200).json({
      success: true,
      message: `Ticket assegnato a ${leastBusy.name}`,
      data: updatedTicket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Ottieni lista operatori (per assegnazione)
// @route   GET /api/tickets/operators
// @access  Private (Operator)
const getOperators = async (req, res) => {
  try {
    const operators = await User.find({ role: 'operator' }).select('name email');

    res.status(200).json({
      success: true,
      data: operators
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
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
};
