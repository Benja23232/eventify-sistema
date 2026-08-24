import React from 'react';
import prisma from '../../../lib/prisma';
import { crearParticipante } from '../../../lib/actions';
import Link from 'next/link';

export default async function NuevoParticipantePage() {
  const localidades = await prisma.localidad.findMany();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 p-8">
      <div className="max-w-xl mx-auto bg-neutral-900 p-8 rounded-[20px] border border-neutral-800 shadow-xl">
        <Link href="/participantes" className="text-neutral-500 mb-6 block hover:text-white transition-colors">
          ← Volver a Participantes
        </Link>
        
        <h1 className="text-2xl font-bold text-white mb-6">Nuevo Participante</h1>
        
        <form 
          action={async (formData) => {
            'use server'
            await crearParticipante(formData)
          }} 
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <input 
              name="nombre" 
              placeholder="Nombre" 
              required 
              className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" 
            />
            <input 
              name="apellido" 
              placeholder="Apellido" 
              required 
              className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" 
            />
          </div>

          <input 
            name="dni" 
            placeholder="DNI" 
            required 
            className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" 
          />
          
          <input 
            type="date" 
            name="fechaNacimiento" 
            required 
            className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" 
          />
          
          <input 
            name="celular" 
            placeholder="Celular" 
            className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" 
          />
          
          <select 
            name="localidadId" 
            className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white"
          >
            {localidades.map(l => (
              <option key={l.id} value={l.id}>{l.nombre}</option>
            ))}
          </select>
          
          <button 
            type="submit" 
            className="bg-amber-500 text-neutral-950 font-bold p-3 rounded-xl mt-4 hover:bg-amber-600 transition-colors"
          >
            Registrar
          </button>
        </form>
      </div>
    </div>
  );
}