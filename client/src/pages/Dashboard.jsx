import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';

const StatCard = ({ label, value, color, icon }) => (
  <div className={`${color} rounded-lg p-4 text-center`}>
    <div className="text-3xl mb-1">{icon}</div>
    <div className="text-2xl font-bold">{value}</div>
    <div className="text-sm opacity-80">{label}</div>
  </div>
);

const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsed = JSON.parse(userData);
      setUser(parsed);
      
      // Se non è operatore, redirect
      if (parsed.role !== 'operator') {
        navigate('/tickets');
        return;
      }
    }
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        '[localhost](http://localhost:5000/api/tickets/dashboard/stats)',
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setData(response.data.data);
    } catch (err) {
      setError('Errore nel caricamento della dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-red-50 text-red-700 p-4 rounded-lg">{error}</div>
      </div>
    );
  }

  const { stats, urgentUnassigned, myTickets, recentTickets } = data;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Operatore</h1>
        <p className="text-gray-600">Benvenuto, {user?.name}</p>
      </div>

      {/* Statistiche principali */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Aperti"
          value={stats.open}
          color="bg-yellow-100 text-yellow-800"
          icon="📬"
        />
        <StatCard
          label="In lavorazione"
          value={stats.inProgress}
          color="bg-blue-100 text-blue-800"
          icon="🔧"
        />
        <StatCard
          label="Risolti"
          value={stats.resolved}
          color="bg-green-100 text-green-800"
          icon="✅"
        />
        <StatCard
          label="Chiusi"
          value={stats.closed}
          color="bg-gray-100 text-gray-800"
          icon="📁"
        />
      </div>

      {/* Alert e metriche chiave */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🚨</span>
            <div>
              <div className="text-red-800 font-semibold text-xl">{stats.urgent}</div>
              <div className="text-red-600 text-sm">Urgenti</div>
            </div>
          </div>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">⚠️</span>
            <div>
              <div className="text-orange-800 font-semibold text-xl">{stats.highPriority}</div>
              <div className="text-orange-600 text-sm">Alta priorità</div>
            </div>
          </div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">👤</span>
            <div>
              <div className="text-purple-800 font-semibold text-xl">{stats.myAssigned}</div>
              <div className="text-purple-600 text-sm">Assegnati a me</div>
            </div>
          </div>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📭</span>
            <div>
              <div className="text-gray-800 font-semibold text-xl">{stats.unassigned}</div>
              <div className="text-gray-600 text-sm">Non assegnati</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ticket urgenti non assegnati */}
        <div className="bg-white rounded-lg shadow p-4">
          <h2 className="text-lg font-semibold text-red-600 mb-4 flex items-center gap-2">
            <span>🚨</span> Ticket urgenti non assegnati
          </h2>
          {urgentUnassigned.length === 0 ? (
            <p className="text-gray-500 text-center py-4">
              ✨ Nessun ticket urgente in attesa
            </p>
          ) : (
            <div className="space-y-2">
              {urgentUnassigned.map(ticket => (
                <Link
                  key={ticket._id}
                  to={`/tickets/${ticket._id}`}
                  className="block p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 line-clamp-1">
                        {ticket.title}
                      </div>
                      <div className="text-sm text-gray-500">
                        Da: {ticket.user?.name} • {formatDate(ticket.createdAt)}
                      </div>
                    </div>
                    <PriorityBadge priority={ticket.priority} size="xs" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* I miei ticket assegnati */}
        <div className="bg-white rounded-lg shadow p-4">
          <h2 className="text-lg font-semibold text-purple-600 mb-4 flex items-center gap-2">
            <span>👤</span> I miei ticket
          </h2>
          {myTickets.length === 0 ? (
            <p className="text-gray-500 text-center py-4">
              Nessun ticket assegnato
            </p>
          ) : (
            <div className="space-y-2">
              {myTickets.map(ticket => (
                <Link
                  key={ticket._id}
                  to={`/tickets/${ticket._id}`}
                  className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 line-clamp-1">
                        {ticket.title}
                      </div>
                      <div className="text-sm text-gray-500">
                        {ticket.user?.name}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <PriorityBadge priority={ticket.priority} size="xs" />
                      <StatusBadge status={ticket.status} size="xs" showIcon={false} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <Link
            to="/tickets?myAssigned=true"
            className="block text-center text-blue-600 hover:underline mt-4 text-sm"
          >
            Vedi tutti →
          </Link>
        </div>
      </div>

      {/* Ticket recenti */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
            <span>🕐</span> Ticket aperti recenti
          </h2>
          <Link
            to="/tickets"
            className="text-blue-600 hover:underline text-sm"
          >
            Vedi tutti →
          </Link>
        </div>
        {recentTickets.length === 0 ? (
          <p className="text-gray-500 text-center py-4">
            Nessun ticket recente
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 text-left">
                <tr>
                  <th className="px-4 py-2 text-sm font-medium text-gray-600">Titolo</th>
                  <th className="px-4 py-2 text-sm font-medium text-gray-600">Utente</th>
                  <th className="px-4 py-2 text-sm font-medium text-gray-600">Priorità</th>
                  <th className="px-4 py-2 text-sm font-medium text-gray-600">Assegnato</th>
                  <th className="px-4 py-2 text-sm font-medium text-gray-600">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recentTickets.map(ticket => (
                  <tr key={ticket._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link
                        to={`/tickets/${ticket._id}`}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        {ticket.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {ticket.user?.name}
                    </td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={ticket.priority} size="xs" />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {ticket.assignedTo?.name || (
                        <span className="text-gray-400 italic">Non assegnato</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {formatDate(ticket.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
