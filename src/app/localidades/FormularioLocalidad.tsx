'use client';

import React, { useActionState, useRef } from 'react';
import { crearLocalidadAction } from './actions';

export default function FormularioLocalidad() {
  const [state, formAction, isPending] = useActionState(crearLocalidadAction, null);
  const formRef = useRef<HTMLFormElement>(null);

  // Si fue exitoso, reseteamos el formulario para poder cargar otra localidad rápido
  if (state?.success && formRef.current) {
    formRef.current.reset();
  }

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      <input 
        required 
        type="text" 
        name="nombre" 
        placeholder="Ej: Buenos Aires, Córdoba..." 
        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none"
      />
      
      <button 
        type="submit" 
        disabled={isPending}
        className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold py-3 rounded-xl transition-all disabled:opacity-50"
      >
        {isPending ? '⏳ Guardando...' : 'Guardar Localidad'}
      </button>

      {/* Mensajes de Feedback visuales */}
      {state?.success && (
        <p className="text-emerald-400 text-sm font-semibold mt-2">✅ {state.message}</p>
      )}
      {state?.error && (
        <p className="text-red-400 text-sm font-semibold mt-2">❌ {state.error}</p>
      )}
    </form>
  );
}