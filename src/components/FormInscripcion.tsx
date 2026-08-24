'use client'
import React, { useState } from 'react';
import { buscarParticipantePorDni, crearInscripcion, crearParticipanteEInscripcion } from '@/lib/actions';
import { useRouter } from 'next/navigation';

// 1. Agregamos localidades a las props
export default function FormInscripcion({ eventos, roles, localidades }: { eventos: any[], roles: any[], localidades: any[] }) {
  const router = useRouter();
  
  const [dni, setDni] = useState('');
  const [participante, setParticipante] = useState<any>(null);
  const [isNuevo, setIsNuevo] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });

  const handleBuscar = async () => {
    if (!dni) return;
    setBuscando(true);
    setMensaje({ texto: '', tipo: '' });
    setIsNuevo(false);
    
    const resultado = await buscarParticipantePorDni(dni);
    
    if (resultado) {
      setParticipante(resultado);
      setMensaje({ texto: 'Participante encontrado en el sistema.', tipo: 'exito' });
    } else {
      setParticipante(null);
      setIsNuevo(true);
      setMensaje({ texto: 'DNI no registrado. Completá sus datos para registrarlo e inscribirlo.', tipo: 'info' });
    }
    setBuscando(false);
  };

  return (
    <div className="bg-neutral-900/50 backdrop-blur-xl p-8 rounded-3xl border border-neutral-800 shadow-2xl">
      
      {/* PASO 1: BUSCADOR */}
      <div className="mb-8 border-b border-neutral-800 pb-8">
        <label className="text-sm font-bold text-neutral-400 mb-3 block uppercase tracking-wider">
          Paso 1: Buscar Participante por DNI
        </label>
        <div className="flex gap-3">
          <input 
            type="text" 
            placeholder="Ej: 45123456" 
            value={dni}
            onChange={(e) => setDni(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleBuscar(); } }}
            className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-5 py-3 focus:outline-none focus:border-amber-500 transition-colors text-white font-medium" 
          />
          <button 
            type="button" 
            onClick={handleBuscar}
            disabled={buscando || !dni}
            className="bg-neutral-800 hover:bg-neutral-700 text-white font-bold px-8 rounded-xl transition-all disabled:opacity-50"
          >
            {buscando ? 'Buscando...' : 'Buscar'}
          </button>
        </div>
        
        {mensaje.texto && (
          <div className={`mt-4 p-4 rounded-xl border flex items-center gap-4 ${mensaje.tipo === 'exito' ? 'bg-amber-500/10 border-amber-500/20' : 'bg-blue-500/10 border-blue-500/20'}`}>
            <div className={`w-10 h-10 text-neutral-950 font-bold rounded-full flex items-center justify-center ${mensaje.tipo === 'exito' ? 'bg-amber-500' : 'bg-blue-500'}`}>
              {mensaje.tipo === 'exito' ? '✓' : 'i'}
            </div>
            <div>
              <p className={`text-xs font-bold uppercase ${mensaje.tipo === 'exito' ? 'text-amber-500' : 'text-blue-500'}`}>
                {mensaje.tipo === 'exito' ? 'Datos recuperados' : 'Nuevo registro'}
              </p>
              <p className="text-white font-bold">
                {mensaje.tipo === 'exito' ? `${participante.nombre} ${participante.apellido}` : mensaje.texto}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* PASO 2: FORMULARIO DINÁMICO */}
      <div className={`transition-all duration-500 ${participante || isNuevo ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
        <label className="text-sm font-bold text-neutral-400 mb-4 block uppercase tracking-wider">
          Paso 2: Detalles de la Inscripción
        </label>
        
        <form 
          action={async (formData) => {
            if (isNuevo) {
              await crearParticipanteEInscripcion(formData);
            } else {
              await crearInscripcion(formData);
            }
            router.push('/');
          }} 
          className="flex flex-col gap-6"
        >
          {participante && <input type="hidden" name="participanteId" value={participante.id} />}
          
          {isNuevo && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 bg-neutral-950 rounded-2xl border border-neutral-800">
              <input type="hidden" name="dni" value={dni} />
              
              <div className="flex flex-col gap-2">
                <label className="text-xs text-neutral-500 uppercase font-semibold">Nombre *</label>
                <input type="text" name="nombre" required className="bg-neutral-900 p-3 rounded-xl border border-neutral-800 text-white outline-none focus:border-amber-500" />
              </div>
              
              <div className="flex flex-col gap-2">
                <label className="text-xs text-neutral-500 uppercase font-semibold">Apellido *</label>
                <input type="text" name="apellido" required className="bg-neutral-900 p-3 rounded-xl border border-neutral-800 text-white outline-none focus:border-amber-500" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs text-neutral-500 uppercase font-semibold">Email (Opcional)</label>
                <input type="email" name="email" placeholder="ejemplo@correo.com" className="bg-neutral-900 p-3 rounded-xl border border-neutral-800 text-white outline-none focus:border-amber-500" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs text-neutral-500 uppercase font-semibold">Nacimiento *</label>
                <input type="date" name="fechaNacimiento" required className="bg-neutral-900 p-3 rounded-xl border border-neutral-800 text-white outline-none focus:border-amber-500 [color-scheme:dark]" />
              </div>

              {/* Ajustamos Celular para que comparta fila con Localidad */}
              <div className="flex flex-col gap-2">
                <label className="text-xs text-neutral-500 uppercase font-semibold">Celular</label>
                <input type="text" name="celular" placeholder="Ej: 2392-123456" className="bg-neutral-900 p-3 rounded-xl border border-neutral-800 text-white outline-none focus:border-amber-500" />
              </div>

              {/* 2. NUEVO CAMPO: Localidad */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-xs text-neutral-500 uppercase font-semibold">Localidad *</label>
                <select name="localidadId" required className="bg-neutral-900 p-3 rounded-xl border border-neutral-800 text-white outline-none focus:border-amber-500 appearance-none cursor-pointer">
                  <option value="">-- Seleccionar localidad --</option>
                  {localidades.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.nombre}</option>
                  ))}
                </select>
              </div>

            </div>
          )}

          {/* CAMPOS COMUNES: EVENTO Y ROL */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs text-neutral-500 uppercase font-semibold">Evento *</label>
              <select name="eventoId" required className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white appearance-none cursor-pointer">
                <option value="">-- Seleccionar evento --</option>
                {eventos.map(e => (
                  <option key={e.id} value={e.id}>{e.nombre}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs text-neutral-500 uppercase font-semibold">Rol asignado *</label>
              <select name="rolId" required className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white appearance-none cursor-pointer">
                {roles.map(r => (
                  <option key={r.id} value={r.id}>{r.nombre}</option>
                ))}
              </select>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={!participante && !isNuevo}
            className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 font-extrabold p-4 rounded-xl mt-4 transition-all shadow-[0_4px_14px_0_rgba(245,158,11,0.39)] text-lg"
          >
            {isNuevo ? 'Crear e Inscribir' : 'Confirmar Inscripción'}
          </button>
        </form>
      </div>
    </div>
  );
}