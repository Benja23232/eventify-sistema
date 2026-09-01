'use client';

import React, { useState } from 'react';
import { crearParticipante } from '@/lib/actions';

export default function FormularioNuevoParticipante({ localidades }: { localidades: any[] }) {
  const [tieneMedicacion, setTieneMedicacion] = useState(false);
  const [tieneDieta, setTieneDieta] = useState(false);
  const [estaVacunado, setEstaVacunado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsPending(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = await crearParticipante(formData);

    if (result && !result.success) {
      setError(result.message);
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-semibold p-4 rounded-xl text-center">
          {error}
        </div>
      )}

      {/* DATOS PERSONALES */}
      <div>
        <h3 className="text-amber-500 font-bold mb-3 border-b border-neutral-800 pb-2 text-sm uppercase tracking-wider">Datos Personales</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-neutral-400 text-xs font-semibold mb-1">Nombre *</label>
            <input required type="text" name="nombre" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-neutral-400 text-xs font-semibold mb-1">Apellido *</label>
            <input required type="text" name="apellido" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-neutral-400 text-xs font-semibold mb-1">DNI *</label>
            <input required type="text" name="dni" placeholder="Ej: 41000000" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-neutral-400 text-xs font-semibold mb-1">Fecha de Nacimiento *</label>
            <input required type="date" name="fechaNacimiento" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none [color-scheme:dark]" />
          </div>
        </div>
      </div>

      {/* CONTACTO Y UBICACIÓN */}
      <div>
        <h3 className="text-amber-500 font-bold mb-3 border-b border-neutral-800 pb-2 text-sm uppercase tracking-wider">Contacto</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-neutral-400 text-xs font-semibold mb-1">Correo Electrónico</label>
            <input type="email" name="email" placeholder="correo@ejemplo.com" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-neutral-400 text-xs font-semibold mb-1">Celular</label>
            <input type="text" name="celular" placeholder="Ej: 2392..." className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-neutral-400 text-xs font-semibold mb-1">Localidad *</label>
            <select required name="localidadId" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none">
              <option value="">Seleccioná una localidad</option>
              {localidades.map((loc) => (
                <option key={loc.id} value={loc.id}>{loc.nombre}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* INFORMACIÓN MÉDICA Y ADICIONAL */}
      <div>
        <h3 className="text-amber-500 font-bold mb-3 border-b border-neutral-800 pb-2 text-sm uppercase tracking-wider">Información Médica y Adicional</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-neutral-400 text-xs font-semibold mb-1">Grupo Sanguíneo</label>
            <input type="text" name="grupoSanguineo" placeholder="Ej: 0+" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-neutral-400 text-xs font-semibold mb-1">Obra Social</label>
            <input type="text" name="obraSocial" placeholder="Ej: OSDE, IOMA..." className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none" />
          </div>

          {/* MEDICACIÓN */}
          <div className="sm:col-span-2 p-4 bg-neutral-950/50 rounded-xl border border-neutral-800">
            <label className="block text-neutral-400 text-xs font-semibold mb-2">¿Tomás alguna medicación o tenés alergias?</label>
            <select 
              name="medicacionSelect" 
              onChange={(e) => setTieneMedicacion(e.target.value === 'si')}
              className="w-full mb-3 bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="si">Sí</option>
            </select>
            {tieneMedicacion && (
              <input required type="text" name="medicacionDetalle" placeholder="Especificá cuál..." className="w-full bg-neutral-950 border border-amber-500/50 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none" />
            )}
          </div>

          {/* DIETA */}
          <div className="sm:col-span-2 p-4 bg-neutral-950/50 rounded-xl border border-neutral-800">
            <label className="block text-neutral-400 text-xs font-semibold mb-2">¿Tenés alguna dieta especial? (Ej: Celíaco, Vegano)</label>
            <select 
              name="dietaSelect" 
              onChange={(e) => setTieneDieta(e.target.value === 'si')}
              className="w-full mb-3 bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="si">Sí</option>
            </select>
            {tieneDieta && (
              <input required type="text" name="dietaDetalle" placeholder="Especificá tu dieta..." className="w-full bg-neutral-950 border border-amber-500/50 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none" />
            )}
          </div>

          {/* VACUNACIÓN */}
          <div className="sm:col-span-2 p-4 bg-neutral-950/50 rounded-xl border border-neutral-800">
            <label className="block text-neutral-400 text-xs font-semibold mb-2">¿Estás vacunado?</label>
            <select 
              name="vacunadoSelect" 
              onChange={(e) => setEstaVacunado(e.target.value === 'si')}
              className="w-full mb-3 bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="si">Sí</option>
            </select>
            {estaVacunado && (
              <input required type="text" name="vacunadoDetalle" placeholder="Aclaración o dosis (Opcional)..." className="w-full bg-neutral-950 border border-amber-500/50 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none" />
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-neutral-400 text-xs font-semibold mb-1">Observaciones Generales</label>
            <textarea name="observaciones" rows={2} placeholder="Algo importante a tener en cuenta..." className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none resize-none"></textarea>
          </div>
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isPending}
        className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 font-extrabold text-sm py-4 rounded-xl mt-4 transition-all disabled:opacity-50 flex justify-center items-center gap-2"
      >
        {isPending ? '⏳ Guardando participante...' : '🚀 Registrar Participante'}
      </button>
    </form>
  );
}