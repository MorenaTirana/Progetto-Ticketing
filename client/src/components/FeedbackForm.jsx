import { useState } from 'react';
import axios from 'axios';

const FeedbackForm = ({ ticketId, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isResolved, setIsResolved] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (rating === 0) {
      setError('Seleziona una valutazione');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `[localhost](http://localhost:5000/api/tickets/${ticketId}/feedback)`,
        { rating, comment, isResolved },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setSubmitted(true);
      if (onSubmit) onSubmit();
    } catch (err) {
      setError(err.response?.data?.message || 'Errore nell\'invio del feedback');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
        <span className="text-2xl mb-2 block">🎉</span>
        <p className="text-green-800 font-medium">Grazie per il tuo feedback!</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 rounded-lg p-4 space-y-4">
      <h3 className="font-semibold text-gray-700 flex items-center gap-2">
        <span>💬</span> Lascia un feedback
      </h3>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded text-sm">
          {error}
        </div>
      )}

      {/* Domanda risoluzione */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Il problema è stato risolto?
        </label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="isResolved"
              checked={isResolved === true}
              onChange={() => setIsResolved(true)}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-sm">✅ Sì</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="isResolved"
              checked={isResolved === false}
              onChange={() => setIsResolved(false)}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-sm">❌ No</span>
          </label>
        </div>
      </div>

      {/* Rating stelle */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Valutazione del supporto
        </label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="text-3xl transition-transform hover:scale-110 focus:outline-none"
            >
              {star <= (hoverRating || rating) ? '⭐' : '☆'}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-1">
          {rating === 0 && 'Clicca per valutare'}
          {rating === 1 && 'Pessimo'}
          {rating === 2 && 'Scarso'}
          {rating === 3 && 'Sufficiente'}
          {rating === 4 && 'Buono'}
          {rating === 5 && 'Eccellente'}
        </p>
      </div>

      {/* Commento */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Commento (opzionale)
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows="3"
          placeholder="Come possiamo migliorare il nostro servizio?"
          maxLength={500}
        />
        <p className="text-xs text-gray-400 text-right">{comment.length}/500</p>
      </div>

      <button
        type="submit"
        disabled={loading || rating === 0}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 
                   disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Invio in corso...' : 'Invia feedback'}
      </button>
    </form>
  );
};

export default FeedbackForm;
