import { useState, useEffect } from 'react';
import axios from 'axios';

const FIELD_LABELS = {
  status: 'Stato',
  priority: 'Priorità',
  assignedTo: 'Assegnato a',
  created: 'Creazione'
};

const VALUE_LABELS = {
  open: 'Aperto',
  in_progress: 'In lavorazione',
  resolved: 'Risolto',
  closed: 'Chiuso',
  low: 'Bassa',
  medium: 'Media',
  high: 'Alta',
  urgent: 'Urgente'
};

const TicketHistory = ({ ticketId }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `[localhost](http://localhost:5000/api/tickets/${ticketId}/history)`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setHistory(response.data.data);
      } catch (err) {
        setError('Errore nel caricamento dello storico');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (ticketId) {
      fetchHistory();
    }
  }, [ticketId]);

  const formatValue = (value) => {
    if (!value || value === 'null') return '(nessuno)';
    return VALUE_LABELS[value] || value;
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

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
        <div className="space-y-3">
          <div className="h-3 bg-gray-200 rounded"></div>
          <div className="h-3 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return <p className="text-red-500 text-sm">{error}</p>;
  }

  if (history.length === 0) {
    return (
      <p className="text-gray-500 text-sm italic">
        Nessuna modifica registrata
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-700 flex items-center gap-2">
        <span>📜</span> Storico modifiche
      </h3>
      
      <div className="relative border-l-2 border-gray-200 pl-6 space-y-6">
        {history.map((entry, index) => (
          <div key={entry._id || index} className="relative">
            {/* Pallino sulla timeline */}
            <div className="absolute -left-8 w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow"></div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex justify-between items-start mb-1">
                <span className="font-medium text-gray-900">
                  {entry.changedBy?.name || 'Sistema'}
                </span>
                <span className="text-xs text-gray-500">
                  {formatDate(entry.createdAt)}
                </span>
              </div>
              
              <div className="text-sm text-gray-600">
                {entry.field === 'created' ? (
                  <span>Ha creato il ticket</span>
                ) : (
                  <>
                    Ha modificato <span className="font-medium">{FIELD_LABELS[entry.field] || entry.field}</span>
                    <div className="mt-1 flex items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 bg-red-50 text-red-700 rounded">
                        {formatValue(entry.oldValue)}
                      </span>
                      <span>→</span>
                      <span className="px-2 py-0.5 bg-green-50 text-green-700 rounded">
                        {formatValue(entry.newValue)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TicketHistory;
