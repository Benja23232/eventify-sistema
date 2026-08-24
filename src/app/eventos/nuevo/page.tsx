import React from 'react';
import prisma from '../../../lib/prisma';
import { crearEvento } from '../../../lib/actions';
import Link from 'next/link';

export default async function NuevoEventoPage() {
  const localidades = await prisma.localidad.findMany();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 p-8">
      <div className="max-w-xl mx-auto bg-neutral-900 p-8 rounded-[20px] border border-neutral-800 shadow-2xl">
        <Link href="/" className="text-neutral-500 mb-4 block hover:text-amber-500 transition-colors text-sm font-medium">
          ← Volver
        </Link>
        
        <h1 className="text-2xl font-bold text-white mb-6">Crear Evento</h1>
        
        <form 
          action={async (formData) => {
            'use server'
            await crearEvento(formData)
          }} 
          className="flex flex-col gap-5"
        >
          <div>
            <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Nombre del Evento</label>
            <input 
              name="nombre" 
              placeholder="Ej: Encuentro Tecnológico 2026" 
              required 
              className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" 
            />
          </div>
          
          <div>
            <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Descripción</label>
            <textarea 
              name="descripcion" 
              placeholder="Breve descripción del evento..." 
              className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" 
            />
          </div>
          
          <div>
            <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Fecha y Hora de Inicio</label>
            <input 
              type="datetime-local" 
              name="fechaInicio" 
              required 
              className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" 
            />
          </div>
          
          <div>
            <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Fecha y Hora de Fin</label>
            <input 
              type="datetime-local" 
              name="fechaFin" 
              required 
              className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" 
            />
          </div>

          <div>
            <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Localidad</label>
            <select 
              name="localidadId" 
              className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white cursor-pointer"
            >
              {localidades.map(l => (
                <option key={l.id} value={l.id}>{l.nombre}</option>
              ))}
            </select>
          </div>
          
          <button 
            type="submit" 
            className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold p-3.5 rounded-xl mt-4 transition-all shadow-[0_4px_14px_0_rgba(245,158,11,0.39)]"
          >
            Guardar Evento
          </button>
        </form>
      </div>
    </div>
  );
}