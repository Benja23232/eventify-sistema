'use client';

import React, { useState, useEffect } from 'react';

export default function LinkCompartir({ eventoId }: { eventoId: number }) {
  const [link, setLink] = useState('');
  const [copiado, setCopiado] = useState(false);

  // Usamos useEffect para que tome automáticamente la URL base 
  // (localhost en tu compu, o el link real cuando lo subas a Vercel)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setLink(`${window.location.origin}/eventos/${eventoId}/inscribirse`);
    }
  }, [eventoId]);

  const copiarAlPortapapeles = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      // Volvemos el botón a la normalidad después de 2 segundos
      setTimeout(() => setCopiado(false), 2000);
    } catch (err) {
      console.error('Error al copiar: ', err);
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 mt-6">
      <h3 className="text-white font-bold text-lg mb-2">🔗 Link Público de Inscripción</h3>
      <p className="text-neutral-400 text-sm mb-4">
        Copiá este enlace y compartilo en WhatsApp, Instagram o grupos para que los participantes se anoten solos.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 items-center bg-neutral-950 p-2 rounded-xl border border-neutral-800">
        <input 
          type="text" 
          readOnly 
          value={link} 
          className="flex-1 bg-transparent text-neutral-400 px-3 text-sm outline-none w-full truncate cursor-default"
        />
        
        <button 
          onClick={copiarAlPortapapeles}
          className={`px-4 py-2 rounded-lg font-bold text-sm transition-all whitespace-nowrap w-full sm:w-auto ${
            copiado 
              ? 'bg-emerald-500 text-neutral-950' 
              : 'bg-amber-500 hover:bg-amber-600 text-neutral-950'
          }`}
        >
          {copiado ? '✅ ¡Copiado!' : '📋 Copiar Link'}
        </button>
      </div>
    </div>
  );
}