'use client';

import React, { useActionState } from 'react';
import { enviarInvitacionAction } from './accionesInvitacion';

export default function BotonInvitar({ eventoId }: { eventoId: number }) {
  const [state, formAction, isPending] = useActionState(enviarInvitacionAction, null);

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 mt-6">
      <h3 className="text-white font-bold text-lg mb-2">📨 Invitar Participante</h3>
      <p className="text-neutral-400 text-sm mb-4">
        Escribí el correo de la persona. Le va a llegar un mail con el link directo para autoinscribirse.
      </p>

      <form action={formAction} className="flex flex-col sm:flex-row gap-3">
        <input type="hidden" name="eventoId" value={eventoId} />
        
        <input 
          required 
          type="email" 
          name="email" 
          placeholder="correo@ejemplo.com" 
          className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-white focus:border-amber-500 focus:outline-none transition-colors text-sm"
        />
        
        <button 
          type="submit" 
          disabled={isPending}
          className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50 text-sm whitespace-nowrap flex items-center justify-center"
        >
          {isPending ? 'Enviando...' : 'Enviar Invitación'}
        </button>
      </form>

      {/* Mensajes de Feedback */}
      {state?.success && (
        <p className="text-emerald-400 text-sm mt-3 font-semibold">✅ {state.message}</p>
      )}
      {state?.error && (
        <p className="text-red-400 text-sm mt-3 font-semibold">❌ {state.error}</p>
      )}
    </div>
  );
}