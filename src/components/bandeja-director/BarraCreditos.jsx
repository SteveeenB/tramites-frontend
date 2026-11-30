import React from 'react';

// Barra de progreso para créditos
const BarraCreditos = ({ aprobados, requeridos }) => {
  const pct = requeridos > 0 ? Math.min(100, Math.round((aprobados / requeridos) * 100)) : 0;
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-gray-700">{aprobados ?? 0} / {requeridos ?? 0}</span>
        <span className="text-xs text-gray-500">{pct}%</span>
      </div>
      <div className="h-1.5 w-24 rounded-full bg-gray-200">
        <div
          className={`h-1.5 rounded-full ${pct >= 100 ? 'bg-green-500' : 'bg-amber-400'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export default BarraCreditos;
