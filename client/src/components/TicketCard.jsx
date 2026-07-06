import { Link } from 'react-router-dom';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';

const TicketCard = ({ ticket }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <Link
      to={`/tickets/${ticket._id}`}
      className="block bg-white rounded-lg shadow hover:shadow-md transition-shadow border border-gray-100"
    >
      <div className="p-4">
        {/* Header con titolo e badge */}
        <div className="flex justify-between items-start gap-2 mb-2">
          <h3 className="font-semibold text-gray-900 line-clamp-1 flex-1">
            {ticket.title}
          </h3>
          <div className="flex gap-2 flex-shrink-0">
            <PriorityBadge priority={ticket.priority} size="xs" />
            <StatusBadge status={ticket.status} size="xs" showIcon={false} />
          </div>
        </div>

        {/* Descrizione troncata */}
        <p className="text-gray-600 text-sm line-clamp-2 mb-3">
          {ticket.description}
        </p>

        {/* Footer con meta info */}
        <div className="flex justify-between items-center text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <span className="capitalize bg-gray-100 px-2 py-0.5 rounded">
              {ticket.category}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {ticket.assignedTo && (
              <span className="flex items-center gap-1">
                <span>👤</span>
                {ticket.assignedTo.name}
              </span>
            )}
            <span>{formatDate(ticket.createdAt)}</span>
          </div>
        </div>

        {/* Indicatore feedback se presente */}
        {ticket.feedback?.rating && (
          <div className="mt-2 pt-2 border-t border-gray-100 flex items-center gap-1 text-xs text-gray-500">
            <span>Valutazione:</span>
            <span className="text-yellow-500">
              {'⭐'.repeat(ticket.feedback.rating)}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default TicketCard;
