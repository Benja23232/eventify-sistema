'use client'
import React, { useState } from 'react';
import { loginAction } from '@/lib/actions';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCargando(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const res = await loginAction(formData);

    if (res.success) {
      router.push('/');
      router.refresh();
    } else {
      // Usamos '||' para garantizar que siempre se le pase un string al estado
      setError(res.message || 'Ocurrió un error inesperado al iniciar sesión.');
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6">
      <div className="bg-neutral-900/50 backdrop-blur-xl border border-neutral-800 p-8 rounded-3xl max-w-md w-full shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black tracking-tight text-amber-500">Eventify</h1>
          <p className="text-neutral-400 text-sm mt-2">Iniciá sesión para gestionar tus eventos</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm mb-6 text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Correo Electrónico</label>
            <input type="email" name="email" required className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white outline-none focus:border-amber-500" placeholder="admin@eventify.com" />
          </div>

          <div>
            <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Contraseña</label>
            <input type="password" name="password" required className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white outline-none focus:border-amber-500" placeholder="••••••••" />
          </div>

          <button type="submit" disabled={cargando} className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold p-4 rounded-xl mt-4 transition-all shadow-[0_4px_14px_0_rgba(245,158,11,0.39)] disabled:opacity-50">
            {cargando ? 'Ingresando...' : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  );
}