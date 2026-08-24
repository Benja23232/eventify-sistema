'use server'

import prisma from './prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { enviarMailConQR } from './mail';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { getSession } from './auth';

// --- ACCIÓN DE LOGIN ---
export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  try {
    const admin = await prisma.admin.findUnique({
      where: { email }
    });

    if (!admin) {
      return { success: false, message: 'Credenciales inválidas.' };
    }

    // Nota: Si en tu base de datos pusiste contraseñas de prueba sin hashear, 
    // podés comparar directo (password === admin.password). Si usas bcrypt, usas bcrypt.compare:
    const passwordValida = password === admin.password || await bcrypt.compare(password, admin.password);

    if (!passwordValida) {
      return { success: false, message: 'Contraseña incorrecta.' };
    }

    // Guardamos el ID del admin en una Cookie segura por 1 día
    const cookieStore = await cookies();
    cookieStore.set('admin_id', admin.id.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 24 horas
      path: '/'
    });

    return { success: true };
  } catch (error) {
    console.error('Error en login:', error);
    return { success: false, message: 'Error en el servidor.' };
  }
}

// --- ACCIÓN DE LOGOUT ---
export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete('admin_id');
  redirect('/login');
}

// --- 1. ACCIÓN PARA CREAR UN EVENTO ---
export async function crearEvento(formData: FormData) {
  const nombre = formData.get('nombre') as string
  const descripcion = formData.get('descripcion') as string
  const fechaInicio = new Date(formData.get('fechaInicio') as string)
  const fechaFin = new Date(formData.get('fechaFin') as string)
  const localidadId = parseInt(formData.get('localidadId') as string)

  try {
    await prisma.evento.create({
      data: {
        nombre,
        descripcion,
        fechaInicio,
        fechaFin,
        localidadId,
        inscripcionAdmin: true
      }
    })
    revalidatePath('/')
    redirect('/') 
  } catch (error) {
    console.error('Error al crear evento:', error)
    return { success: false, message: 'Error al guardar el evento.' }
  }
}

// --- 2. ACCIÓN PARA CREAR UN PARTICIPANTE ---
export async function crearParticipante(formData: FormData) {
  const nombre = formData.get('nombre') as string
  const apellido = formData.get('apellido') as string
  const dni = formData.get('dni') as string
  const fechaNacimiento = new Date(formData.get('fechaNacimiento') as string)
  const celular = formData.get('celular') as string
  const localidadId = parseInt(formData.get('localidadId') as string)

  try {
    await prisma.participante.create({
      data: {
        nombre: nombre.toUpperCase(),
        apellido: apellido.toUpperCase(),
        dni,
        fechaNacimiento,
        celular,
        localidadId,
      }
    })
    revalidatePath('/participantes')
    redirect('/participantes')
  } catch (error) {
    console.error('Error al crear participante:', error)
    return { success: false, message: 'Error al guardar. ¿El DNI ya existe?' }
  }
}

// --- 3. ACCIÓN PARA INSCRIPCIÓN RÁPIDA ---
export async function inscribirExpress(formData: FormData) {
  const dni = formData.get('dni') as string
  const eventoId = parseInt(formData.get('eventoId') as string)
  const rolId = parseInt(formData.get('rolId') as string)

  try {
    const participante = await prisma.participante.findUnique({
      where: { dni: dni }
    })

    if (!participante) {
      return { success: false, message: 'No se encontró el DNI.' }
    }

    await prisma.inscripcion.create({
      data: {
        participanteId: participante.id,
        eventoId: eventoId,
        rolId: rolId
      }
    })

    revalidatePath('/')
    revalidatePath('/inscripciones')
    return { success: true, message: `¡${participante.nombre} inscripto!` }
  } catch (error) {
    console.error('Error en inscripción express:', error)
    return { success: false, message: 'Error. ¿Ya está inscripto?' }
  }
}

// --- 4. ACCIÓN PARA CREAR UNA INSCRIPCIÓN (Manual/Completa) ---
export async function crearInscripcion(formData: FormData) {
  const participanteId = parseInt(formData.get('participanteId') as string)
  const eventoId = parseInt(formData.get('eventoId') as string)
  const rolId = parseInt(formData.get('rolId') as string)

  try {
    await prisma.inscripcion.create({ 
      data: { participanteId, eventoId, rolId } 
    })
    revalidatePath('/inscripciones')
    revalidatePath('/')
    redirect('/inscripciones')
  } catch (error) {
    console.error('Error al crear inscripción:', error)
    return { success: false, message: 'Error al registrar la inscripción.' }
  }
}

// --- 5. ACCIONES PARA ELIMINAR ---

export async function eliminarEvento(id: number) {
  try {
    await prisma.inscripcion.deleteMany({ where: { eventoId: id } });
    await prisma.evento.delete({ where: { id } });
    revalidatePath('/');
  } catch (error) {
    console.error('Error al eliminar evento:', error);
  }
}

export async function eliminarParticipante(id: number) {
  try {
    await prisma.inscripcion.deleteMany({ where: { participanteId: id } });
    await prisma.participante.delete({ where: { id } });
    revalidatePath('/participantes');
  } catch (error) {
    console.error('Error al eliminar participante:', error);
  }
}

export async function eliminarInscripcion(id: number) {
  try {
    await prisma.inscripcion.delete({ where: { id } });
    revalidatePath('/inscripciones');
    revalidatePath('/');
  } catch (error) {
    console.error('Error al eliminar inscripción:', error);
  }
}

// --- 6. ACCIÓN PARA BUSCAR PARTICIPANTE EN VIVO ---
export async function buscarParticipantePorDni(dni: string) {
  try {
    const participante = await prisma.participante.findUnique({
      where: { dni: dni }
    });

    if (!participante) return null;

    return {
      id: participante.id,
      nombre: participante.nombre,
      apellido: participante.apellido,
      dni: participante.dni
    };
    
  } catch (error) {
    console.error('Error al buscar DNI:', error);
    return null;
  }
}

// --- 7. ACCIÓN PARA CREAR PARTICIPANTE E INSCRIBIRLO DE UNA + QR ---
export async function crearParticipanteEInscripcion(formData: FormData) {
  try {
    const dni = formData.get('dni') as string;
    const nombre = formData.get('nombre') as string;
    const apellido = formData.get('apellido') as string;
    const celular = formData.get('celular') as string;
    const email = formData.get('email') as string;
    
    const fechaNacimientoStr = formData.get('fechaNacimiento') as string;
    const fechaNacimiento = new Date(fechaNacimientoStr);
    
    const localidadIdStr = formData.get('localidadId') as string;
    const localidadId = localidadIdStr ? parseInt(localidadIdStr) : undefined;

    const eventoId = parseInt(formData.get('eventoId') as string);
    const rolId = parseInt(formData.get('rolId') as string);

    // Creamos al participante manejando de forma segura el email opcional
    const nuevoParticipante = await prisma.participante.create({
      data: {
        dni,
        nombre: nombre.toUpperCase(),
        apellido: apellido.toUpperCase(),
        celular,
        email: email ? email.toLowerCase() : null,
        fechaNacimiento,
        localidadId
      }
    });

    // Lo inscribimos al evento y guardamos la inscripción para obtener su ID único
    const nuevaInscripcion = await prisma.inscripcion.create({
      data: {
        participanteId: nuevoParticipante.id,
        eventoId,
        rolId
      }
    });

    // Buscamos el evento para el correo con QR
    const eventoInfo = await prisma.evento.findUnique({ where: { id: eventoId } });

    // Si el usuario cargó un correo, enviamos el mail con el QR apuntando a la entrada digital
    if (email && eventoInfo) {
      await enviarMailConQR({
        emailDestino: email,
        nombreParticipante: `${nombre} ${apellido}`,
        nombreEvento: eventoInfo.nombre,
        inscripcionId: nuevaInscripcion.id, // ← Pasamos el ID de la inscripción
      });
    }

    revalidatePath('/');
    revalidatePath('/participantes');
    revalidatePath(`/eventos/${eventoId}`);
  } catch (error) {
    console.error('Error al crear participante e inscribir:', error);
  }
}

export async function crearAdmin(formData: FormData) {
  try {
    const session = await getSession();
    const rolesArray = Array.isArray(session?.roles) ? (session?.roles as string[]) : [];
    const esSuperAdmin = rolesArray.includes('ROLE_SUPER_ADMIN') || rolesArray.includes('SUPER_ADMIN');

    if (!esSuperAdmin) {
      return { success: false, message: 'Acceso denegado: Solo el Super Admin puede crear administradores.' };
    }

    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const rol = formData.get('rol') as string; // 'ROLE_SUPER_ADMIN' o 'ROLE_ADMIN'
    const localidadIdStr = formData.get('localidadId') as string;
    const localidadId = localidadIdStr ? parseInt(localidadIdStr) : null;

    // Hasheamos la contraseña por seguridad
    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.admin.create({
      data: {
        email,
        password: hashedPassword,
        roles: [rol], // Guardamos el rol en formato JSON array
        localidadId: rol === 'ROLE_SUPER_ADMIN' ? null : localidadId // Los Super Admin no llevan localidad fija
      }
    });

    revalidatePath('/admins');
    return { success: true };
  } catch (error) {
    console.error('Error al crear administrador:', error);
    return { success: false, message: 'Error al crear. ¿El correo ya está registrado?' };
  }
}

export async function eliminarAdmin(id: number) {
  try {
    const session = await getSession();
    const rolesArray = Array.isArray(session?.roles) ? (session?.roles as string[]) : [];
    const esSuperAdmin = rolesArray.includes('ROLE_SUPER_ADMIN') || rolesArray.includes('SUPER_ADMIN');

    if (!esSuperAdmin) {
      return { success: false, message: 'No autorizado.' };
    }

    // Evitamos que el Super Admin se borre a sí mismo por accidente
    if (session?.id === id) {
      return { success: false, message: 'No puedes eliminar tu propia cuenta de Super Admin.' };
    }

    await prisma.admin.delete({ where: { id } });
    revalidatePath('/admins');
    return { success: true };
  } catch (error) {
    console.error('Error al eliminar administrador:', error);
    return { success: false, message: 'Error al eliminar el administrador.' };
  }
}