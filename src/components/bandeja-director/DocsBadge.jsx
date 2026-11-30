import React from 'react';

// Badge de documentos cargados
const DocsBadge = ({ cargados, requeridos }) => {
  const completo = requeridos > 0 && cargados >= requeridos;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
      completo ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
    }`}>
      {cargados ?? 0}/{requeridos ?? 0}
    </span>
  );
};

export default DocsBadge;
