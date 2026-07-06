const TicketFilters = ({ filters, setFilters, isOperator }) => {
  const handleChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      priority: '',
      category: '',
      myAssigned: false
    });
  };

  const hasActiveFilters = filters.status || filters.priority || filters.category || filters.myAssigned;

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-6">
      <div className="flex flex-wrap gap-4 items-end">
        {/* Filtro Stato */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Stato
          </label>
          <select
            value={filters.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tutti gli stati</option>
            <option value="open">📬 Aperto</option>
            <option value="in_progress">🔧 In lavorazione</option>
            <option value="resolved">✅ Risolto</option>
            <option value="closed">📁 Chiuso</option>
          </select>
        </div>

        {/* Filtro Priorità */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priorità
          </label>
          <select
            value={filters.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tutte le priorità</option>
            <option value="urgent">🔴 Urgente</option>
            <option value="high">🟠 Alta</option>
            <option value="medium">🔵 Media</option>
            <option value="low">⚪ Bassa</option>
          </select>
        </div>

        {/* Filtro Categoria */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Categoria
          </label>
          <select
            value={filters.category}
            onChange={(e) => handleChange('category', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tutte le categorie</option>
            <option value="technical">Tecnico</option>
            <option value="billing">Fatturazione</option>
            <option value="sales">Commerciale</option>
            <option value="general">Generale</option>
            <option value="other">Altro</option>
          </select>
        </div>

        {/* Checkbox solo per operatori */}
        {isOperator && (
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="myAssigned"
              checked={filters.myAssigned}
              onChange={(e) => handleChange('myAssigned', e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <label htmlFor="myAssigned" className="text-sm text-gray-700">
              Solo i miei ticket
            </label>
          </div>
        )}

        {/* Pulsante reset */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-gray-600 hover:text-gray-900 underline"
          >
            Rimuovi filtri
          </button>
        )}
      </div>
    </div>
  );
};

export default TicketFilters;
