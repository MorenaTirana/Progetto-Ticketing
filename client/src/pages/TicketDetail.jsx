import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import CommentSection from '../components/CommentSection';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';
import TicketHistory from '../components/TicketHistory';
import FeedbackForm from '../components/FeedbackForm';

const STATUSES = [
  { value: 'open', label: 'Aperto' },
  { value: 'in_progress', label: 'In lavorazione' },
  { value: 'resolved', label: 'Risolto' },
  { value: 'closed', label: 'Chiuso' }
];

const PRIORITIES = [
  { value: 'low', label: 'Bassa' },
  { value: 'medium', label: 'Media' },
  { value: 'high', label: 'Alta' },
  { value: 'urgent', label: 'Urgente' }
];

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [operators, setOperators] = useState([]);
  const [updating, setUpdating] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    fetchTicket();
  }, [id]);

  useEffect(() => {
    if (user?.role === 'operator') {
      fetchOperators();
    }
  }, [user]);

  const fetchTicket = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `[localhost](http://localhost:5000/api/tickets/${id})`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setTicket(response.data.data);
    } catch (err) {
      setError('Errore nel caricamento del ticket');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOperators = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        '[localhost](http://localhost:5000/api/tickets/operators)',
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setOperators(response.data.data);
    } catch (err) {
      console.error('Errore nel caricamento operatori:', err);
    }
  };

  const updateTicket = async (field, value) => {
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `[localhost](http://localhost:5000/api/tickets/${id})`,
        { [field]: value },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setTicket(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Errore nell\'aggiornamento');
    } finally {
      setUpdating(false);
    }
  };

  const handleAutoAssign = async () => {
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `[localhost](http://localhost:5000/api/tickets/${id}/auto-assign)`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setTicket(response.data.data);
      alert(response.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Errore nell\'assegnazione automatica');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Sei sicuro di voler eliminare questo ticket?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `[localhost](http://localhost:5000/api/tickets/${id})`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      navigate('/tickets');
    } catch (err) {
      setError(err.response?.data?.message || 'Errore nell\'eliminazione');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isOperator = user?.role === 'operator';
  const isOwner = ticket?.user?._id === user?._id;
  const canShowFeedback = isOwner && 
    ['resolved', 'closed'].includes(ticket?.status) && 
    !ticket?.feedback?.rating;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error && !ticket) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 text-red-700 p-4 rounded-lg">
          {error}
        </div>
        <button
          onClick={() => navigate('/tickets')}
          className="mt-4 text-blue-600 hover:underline"
        >
          ← Torna alla lista
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/tickets')}
        className="text-gray-600 hover:text-gray-900 mb-4 flex items-center gap-1"
      >
        ← Torna alla lista
      </button>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {ticket.title}
              </h1>
              <div className="flex flex-wrap gap-2 mb-3">
                <PriorityBadge priority={ticket.priority} />
                <StatusBadge status={ticket.status} />
                <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs capitalize">
                  {ticket.category}
                </span>
              </div>
              <div className="text-sm text-gray-500">
                Creato da <span className="font-medium">{ticket.user?.name}</span> il {formatDate(ticket.createdAt)}
              </div>
            </div>

            {/* Azioni */}
            {(isOperator || isOwner) && (
              <button
                onClick={handleDelete}
                className="text-red-600 hover:text-red-800 text-sm"
              >
                🗑️ Elimina
              </button>
            )}
          </div>
        </div>

        {/* Contenuto principale */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Colonna principale */}
          <div className="lg:col-span-2 space-y-6">
            {/* Descrizione */}
            <div>
              <h2 className="font-semibold text-gray-700 mb-2">Descrizione</h2>
              <p className="text-gray-600 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
                {ticket.description}
              </p>
            </div>

            {/* Form feedback (solo per owner se risolto) */}
            {canShowFeedback && (
              <FeedbackForm ticketId={ticket._id} onSubmit={fetchTicket} />
            )}

            {/* Mostra feedback esistente */}
            {ticket.feedback?.rating && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-2">Feedback utente</h3>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-yellow-500 text-xl">
                    {'⭐'.repeat(ticket.feedback.rating)}
                    {'☆'.repeat(5 - ticket.feedback.rating)}
                  </span>
                  <span className="text-sm text-gray-600">
                    ({ticket.feedback.rating}/5)
                  </span>
                </div>
                {ticket.feedback.comment && (
                  <p className="text-gray-600 text-sm">"{ticket.feedback.comment}"</p>
                )}
                <p className="text-xs text-gray-500 mt-2">
                  Problema risolto: {ticket.feedback.isResolved ? '✅ Sì' : '❌ No'}
                </p>
              </div>
            )}

            {/* Commenti */}
            <CommentSection ticketId={ticket._id} />
          </div>

          {/* Sidebar destra */}
          <div className="space-y-6">
            {/* Pannello operatore */}
            {isOperator && (
              <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                <h3 className="font-semibold text-gray-700">Gestione ticket</h3>

                {/* Modifica stato */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Stato
                  </label>
                  <select
                    value={ticket.status}
                    onChange={(e) => updateTicket('status', e.target.value)}
                    disabled={updating}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  >
                    {STATUSES.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>

                {/* Modifica priorità */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Priorità
                  </label>
                  <select
                    value={ticket.priority}
                    onChange={(e) => updateTicket('priority', e.target.value)}
                    disabled={updating}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  >
                    {PRIORITIES.map(p => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>

                {/* Assegnazione */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Assegnato a
                  </label>
                  <select
                    value={ticket.assignedTo?._id || ''}
                    onChange={(e) => updateTicket('assignedTo', e.target.value || null)}
                    disabled={updating}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="">Non assegnato</option>
                    {operators.map(op => (
                      <option key={op._id} value={op._id}>{op.name}</option>
                    ))}
                  </select>
                </div>

                {/* Auto-assegnazione */}
                <button
                  onClick={handleAutoAssign}
                  disabled={updating}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 
                             disabled:opacity-50 text-sm flex items-center justify-center gap-2"
                >
                  <span>🎯</span> Assegna automaticamente
                </button>
              </div>
            )}

            {/* Info aggiuntive */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-700 mb-3">Informazioni</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">ID Ticket</dt>
                  <dd className="font-mono text-xs">{ticket._id.slice(-8)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Creato</dt>
                  <dd>{formatDate(ticket.createdAt)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Aggiornato</dt>
                  <dd>{formatDate(ticket.updatedAt)}</dd>
                </div>
                {ticket.assignedTo && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Operatore</dt>
                    <dd>{ticket.assignedTo.name}</dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Storico modifiche */}
            <div>
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="w-full text-left text-sm text-blue-600 hover:text-blue-800 flex items-center justify-between"
              >
                <span>📜 Storico modifiche</span>
                <span>{showHistory ? '▲' : '▼'}</span>
              </button>
              {showHistory && (
                <div className="mt-4">
                  <TicketHistory ticketId={ticket._id} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetail;
