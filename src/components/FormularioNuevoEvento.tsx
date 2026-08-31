'use client';

import React, { useState } from 'react';
import { crearEvento } from '@/lib/actions';

export default function FormularioNuevoEvento({ localidades }: { localidades: any[] }) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imagenBase64, setImagenBase64] = useState<string | null>(null);

  // Esta función agarra el archivo de tu PC y lo transforma en texto (Base64)
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Evitamos imágenes muy pesadas (máximo 2MB) para no saturar la base de datos
      if (file.size > 2 * 1024 * 1024) {
        alert("La imagen es muy pesada. Por favor elegí una de menos de 2MB.");
        e.target.value = ''; 
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagenBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImagenBase64(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsPending(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    
    // Eliminamos el archivo crudo para no mandarlo al servidor
    formData.delete('imagenArchivo');
    
    // Y en su lugar, mandamos el texto de la imagen convertido
    if (imagenBase64) {
      formData.append('imagen', imagenBase64);
    }

    const result = await crearEvento(formData);

    if (result && !result.success) {
      setError(result.message);
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-semibold p-4 rounded-xl text-center">
          {error}
        </div>
      )}

      <div>
        <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Nombre del Evento *</label>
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
          rows={3}
          placeholder="Breve descripción del evento..." 
          className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white resize-none" 
        />
      </div>

      {/* NUEVO CAMPO DE SUBIDA DE IMAGEN */}
      <div className="bg-neutral-950/50 p-4 rounded-xl border border-neutral-800 border-dashed transition-all hover:border-amber-500/50">
        <label className="text-xs text-amber-500 uppercase font-semibold block mb-2 flex items-center gap-2">
          <span>🖼️</span> Subir Portada <span className="text-neutral-500 lowercase normal-case">(Opcional - Máx 2MB)</span>
        </label>
        
        <input 
          type="file"
          name="imagenArchivo" 
          accept="image/*"
          onChange={handleImageChange}
          className="w-full text-sm text-neutral-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-amber-500/10 file:text-amber-500 hover:file:bg-amber-500/20 cursor-pointer" 
        />
        
        {/* Vista previa de la imagen */}
        {imagenBase64 && (
          <div className="mt-4 rounded-xl overflow-hidden border border-neutral-800 h-40 relative group">
            <img src={imagenBase64} alt="Vista previa" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <span className="text-white text-xs font-bold bg-black/50 px-3 py-1 rounded-full">Vista Previa</span>
            </div>
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Fecha y Hora de Inicio *</label>
          <input 
            type="datetime-local" 
            name="fechaInicio" 
            required 
            className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white [color-scheme:dark]" 
          />
        </div>
        
        <div>
          <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Fecha y Hora de Fin *</label>
          <input 
            type="datetime-local" 
            name="fechaFin" 
            required 
            className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white [color-scheme:dark]" 
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Localidad *</label>
        <select 
          name="localidadId" 
          required
          className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white cursor-pointer"
        >
          {localidades.map(l => (
            <option key={l.id} value={l.id}>{l.nombre}</option>
          ))}
        </select>
      </div>
      
      <button 
        type="submit" 
        disabled={isPending}
        className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold p-3.5 rounded-xl mt-4 transition-all shadow-[0_4px_14px_0_rgba(245,158,11,0.39)] disabled:opacity-50 disabled:shadow-none flex justify-center items-center gap-2"
      >
        {isPending ? '⏳ Guardando Evento...' : '🚀 Guardar Evento'}
      </button>
    </form>
  );
}