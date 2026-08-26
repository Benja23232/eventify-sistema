'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

// Agregamos 'prevState' como primer parámetro
export async function crearLocalidadAction(prevState: any, formData: FormData) {
  const nombre = formData.get('nombre') as string;

  if (!nombre || nombre.trim() === '') {
    return { error: 'El nombre no puede estar vacío.' };
  }

  try {
    await prisma.localidad.create({
      data: { nombre: nombre.trim() }
    });
    
    // Esto recarga la página para mostrar la nueva localidad al instante
    revalidatePath('/localidades');
    return { success: true, message: '¡Localidad agregada con éxito!' };
  } catch (error) {
    return { error: 'Hubo un error al crear la localidad. Quizás ya existe.' };
  }
}