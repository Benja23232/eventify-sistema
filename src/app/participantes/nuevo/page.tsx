import React from 'react';
import prisma from '@/lib/prisma';
import { crearParticipante } from '@/lib/actions';
import Link from 'next/link';

export default async function NuevoParticipantePage() {
  const localidades = await prisma.localidad.findMany({
    orderBy: { nombre: 'asc' }
  });

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 p-6 md:p-12">
      <div className="max-w-2xl mx-auto">
        <Link href="/participantes" className="text-neutral-500 mb-6 block hover:text-amber-500 transition-colors font-medium text-sm">
          ← Volver a Participantes
        </Link>
        
        <div className="bg-neutral-900/50 backdrop-blur-xl p-8 rounded-3xl border border-neutral-800 shadow-xl">
          <h1 className="text-2xl font-extrabold text-white mb-2">Nuevo Participante</h1>
          <p className="text-neutral-400 text-xs sm:text-sm mb-6">Completá los datos personales, de contacto e información médica.</p>
          
          <form action={async (formData) => {
            'use server'
            await crearParticipante(formData)
          }} className="flex flex-col gap-6">
            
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
                  <label className="block text-neutral-400 text-xs font-semibold mb-1">Nacimiento *</label>
                  <input required type="date" name="fechaNacimiento" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none [color-scheme:dark]" />
                </div>
              </div>
            </div>

            {/* CONTACTO */}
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

            {/* MÉDICA CON LÓGICA INTERACTIVA SÍ/NO INTEGRADA */}
            <div>
              <h3 className="text-amber-500 font-bold mb-3 border-b border-neutral-800 pb-2 text-sm uppercase tracking-wider">Información Médica</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-400 text-xs font-semibold mb-1">Grupo Sanguíneo</label>
                  <input type="text" name="grupoSanguineo" placeholder="Ej: 0+" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-neutral-400 text-xs font-semibold mb-1">Obra Social</label>
                  <input type="text" name="obraSocial" placeholder="Ej: OSDE..." className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none" />
                </div>

                {/* MEDICACION */}
                <div className="sm:col-span-2 p-4 bg-neutral-950/50 rounded-xl border border-neutral-800">
                  <label className="block text-neutral-400 text-xs font-semibold mb-3">¿Tomás alguna medicación o tenés alergias?</label>
                  <div className="relative">
                    <input type="radio" name="medicacionSelect" value="no" id="med-no" defaultChecked className="peer/medno hidden" />
                    <input type="radio" name="medicacionSelect" value="si" id="med-si" className="peer/medsi hidden" />
                    <div className="flex gap-3 mb-2">
                      <label htmlFor="med-no" className="px-5 py-2 rounded-lg border border-neutral-800 text-neutral-400 cursor-pointer peer-checked/medno:bg-neutral-800 peer-checked/medno:text-white transition-all text-sm font-medium">No</label>
                      <label htmlFor="med-si" className="px-5 py-2 rounded-lg border border-neutral-800 text-neutral-400 cursor-pointer peer-checked/medsi:bg-amber-500/20 peer-checked/medsi:text-amber-500 peer-checked/medsi:border-amber-500/50 transition-all text-sm font-medium">Sí</label>
                    </div>
                    <div className="hidden peer-checked/medsi:block mt-3 animate-in fade-in slide-in-from-top-2">
                      <input type="text" name="medicacionDetalle" placeholder="Especificar..." className="w-full bg-neutral-950 border border-amber-500/50 rounded-xl px-4 py-3 text-white focus:border-amber-500 outline-none" />
                    </div>
                  </div>
                </div>

                {/* DIETA */}
                <div className="sm:col-span-2 p-4 bg-neutral-950/50 rounded-xl border border-neutral-800">
                  <label className="block text-neutral-400 text-xs font-semibold mb-3">¿Tenés alguna dieta especial? (Celíaco, Vegano)</label>
                  <div className="relative">
                    <input type="radio" name="dietaSelect" value="no" id="dieta-no" defaultChecked className="peer/dietano hidden" />
                    <input type="radio" name="dietaSelect" value="si" id="dieta-si" className="peer/dietasi hidden" />
                    <div className="flex gap-3 mb-2">
                      <label htmlFor="dieta-no" className="px-5 py-2 rounded-lg border border-neutral-800 text-neutral-400 cursor-pointer peer-checked/dietano:bg-neutral-800 peer-checked/dietano:text-white transition-all text-sm font-medium">No</label>
                      <label htmlFor="dieta-si" className="px-5 py-2 rounded-lg border border-neutral-800 text-neutral-400 cursor-pointer peer-checked/dietasi:bg-amber-500/20 peer-checked/dietasi:text-amber-500 peer-checked/dietasi:border-amber-500/50 transition-all text-sm font-medium">Sí</label>
                    </div>
                    <div className="hidden peer-checked/dietasi:block mt-3 animate-in fade-in slide-in-from-top-2">
                      <input type="text" name="dietaDetalle" placeholder="Especificar..." className="w-full bg-neutral-950 border border-amber-500/50 rounded-xl px-4 py-3 text-white focus:border-amber-500 outline-none" />
                    </div>
                  </div>
                </div>

                {/* VACUNACION */}
                <div className="sm:col-span-2 p-4 bg-neutral-950/50 rounded-xl border border-neutral-800">
                  <label className="block text-neutral-400 text-xs font-semibold mb-3">¿Estás vacunado?</label>
                  <div className="relative">
                    <input type="radio" name="vacunadoSelect" value="no" id="vac-no" defaultChecked className="peer/vacno hidden" />
                    <input type="radio" name="vacunadoSelect" value="si" id="vac-si" className="peer/vacsi hidden" />
                    <div className="flex gap-3 mb-2">
                      <label htmlFor="vac-no" className="px-5 py-2 rounded-lg border border-neutral-800 text-neutral-400 cursor-pointer peer-checked/vacno:bg-neutral-800 peer-checked/vacno:text-white transition-all text-sm font-medium">No</label>
                      <label htmlFor="vac-si" className="px-5 py-2 rounded-lg border border-neutral-800 text-neutral-400 cursor-pointer peer-checked/vacsi:bg-amber-500/20 peer-checked/vacsi:text-amber-500 peer-checked/vacsi:border-amber-500/50 transition-all text-sm font-medium">Sí</label>
                    </div>
                    <div className="hidden peer-checked/vacsi:block mt-3 animate-in fade-in slide-in-from-top-2">
                      <input type="text" name="vacunadoDetalle" placeholder="Aclaración (Opcional)..." className="w-full bg-neutral-950 border border-amber-500/50 rounded-xl px-4 py-3 text-white focus:border-amber-500 outline-none" />
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-neutral-400 text-xs font-semibold mb-1">Observaciones Generales</label>
                  <textarea name="observaciones" rows={2} placeholder="Algo importante a tener en cuenta..." className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none resize-none"></textarea>
                </div>
              </div>
            </div>

            <button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 font-extrabold p-4 rounded-xl mt-4 transition-all shadow-lg shadow-amber-500/20">
              🚀 Registrar Participante
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}