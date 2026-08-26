'use client';

import React, { useActionState } from 'react';
import { autoInscripcionAction } from './actions';

export default function FormularioAutoInscripcion({ eventoId, localidades, roles }: any) {
  const [state, formAction, isPending] = useActionState(autoInscripcionAction, null);

  if (state?.success) {
    return (
      <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl text-center">
        <div className="text-5xl mb-4">🎟️</div>
        <h3 className="text-emerald-400 font-bold text-xl mb-2">¡Inscripción Confirmada!</h3>
        <p className="text-emerald-100/70 text-sm">{state.message}</p>
        <p className="text-neutral-400 text-xs mt-4">Ya podés cerrar esta ventana.</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="eventoId" value={eventoId} />

      {state?.error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-semibold p-4 rounded-xl text-center">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-neutral-400 text-xs font-semibold mb-1">DNI *</label>
          <input required type="text" name="dni" placeholder="Ej: 41000000" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none transition-colors" />
        </div>
        <div>
          <label className="block text-neutral-400 text-xs font-semibold mb-1">Correo Electrónico *</label>
          <input required type="email" name="email" placeholder="Para recibir tu entrada" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none transition-colors" />
        </div>
        <div>
          <label className="block text-neutral-400 text-xs font-semibold mb-1">Nombre *</label>
          <input required type="text" name="nombre" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none transition-colors" />
        </div>
        <div>
          <label className="block text-neutral-400 text-xs font-semibold mb-1">Apellido *</label>
          <input required type="text" name="apellido" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none transition-colors" />
        </div>
        <div>
          <label className="block text-neutral-400 text-xs font-semibold mb-1">Celular</label>
          <input type="text" name="celular" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none transition-colors" />
        </div>
        
        {/* NUEVO CAMPO: Fecha de Nacimiento */}
        <div>
          <label className="block text-neutral-400 text-xs font-semibold mb-1">Fecha de Nacimiento *</label>
          <input required type="date" name="fechaNacimiento" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none transition-colors [color-scheme:dark]" />
        </div>

        <div>
          <label className="block text-neutral-400 text-xs font-semibold mb-1">Tu Localidad *</label>
          <select required name="localidadId" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none transition-colors">
            <option value="">Seleccioná tu ciudad</option>
            {localidades.map((loc: any) => (
              <option key={loc.id} value={loc.id}>{loc.nombre}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-neutral-400 text-xs font-semibold mb-1">¿Cómo participás? *</label>
        <select required name="rolId" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none transition-colors">
          {roles.map((rol: any) => (
            <option key={rol.id} value={rol.id}>{rol.nombre}</option>
          ))}
        </select>
      </div>

      <button 
        type="submit" 
        disabled={isPending}
        className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 font-extrabold text-sm py-4 rounded-xl mt-4 transition-all disabled:opacity-50 flex justify-center items-center gap-2"
      >
        {isPending ? '⏳ Procesando inscripción...' : '🚀 Inscribirme ahora'}
      </button>
    </form>
  );
}