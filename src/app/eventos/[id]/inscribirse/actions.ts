'use server';

import prisma from '@/lib/prisma';
import QRCode from 'qrcode';
import nodemailer from 'nodemailer';

export async function autoInscripcionAction(prevState: any, formData: FormData) {
  try {
    const eventoId = parseInt(formData.get('eventoId') as string);
    const dni = formData.get('dni') as string;
    const nombre = formData.get('nombre') as string;
    const apellido = formData.get('apellido') as string;
    const email = formData.get('email') as string;
    const celular = formData.get('celular') as string;
    const localidadId = parseInt(formData.get('localidadId') as string);
    
    // Capturamos el texto libre del rol
    const rolNombreTexto = formData.get('rolNombre') as string;
    const fechaNacimientoStr = formData.get('fechaNacimiento') as string;
    const fechaNacimiento = new Date(fechaNacimientoStr);

    // NUEVOS DATOS: Médicos y Adicionales
    const grupoSanguineo = formData.get('grupoSanguineo') as string;
    const obraSocial = formData.get('obraSocial') as string;
    const observaciones = formData.get('observaciones') as string;

    // Lógica para Medicación, Dieta y Vacunación
    const medicacionSelect = formData.get('medicacionSelect') as string;
    const medicacion = medicacionSelect === 'si' ? (formData.get('medicacionDetalle') as string) : 'No';

    const dietaSelect = formData.get('dietaSelect') as string;
    const dieta = dietaSelect === 'si' ? (formData.get('dietaDetalle') as string) : 'No';

    const vacunadoSelect = formData.get('vacunadoSelect') as string;
    const vacunado = vacunadoSelect === 'si' ? (formData.get('vacunadoDetalle') as string) : 'No';

    // 1. Buscamos o creamos el rol
    let rol = await prisma.rol.findFirst({
      where: { nombre: rolNombreTexto }
    });

    if (!rol) {
      rol = await prisma.rol.create({ data: { nombre: rolNombreTexto } });
    }

    // 2. Preparamos los datos completos del participante
    const dataParticipante = {
      nombre, 
      apellido, 
      email, 
      celular, 
      localidadId, 
      fechaNacimiento,
      grupoSanguineo,
      obraSocial,
      medicacion,
      dieta,
      vacunado,
      observaciones
    };

    // 3. Buscar si el participante ya existe por DNI
    let participante = await prisma.participante.findUnique({ where: { dni } });

    // 4. Lo creamos o actualizamos
    if (!participante) {
      participante = await prisma.participante.create({
        data: { dni, ...dataParticipante }
      });
    } else {
      participante = await prisma.participante.update({
        where: { dni },
        data: dataParticipante
      });
    }

    // 5. Verificar si ya estaba inscripto (¡Para evitar duplicados si tocan dos veces el botón!)
    const inscripcionExistente = await prisma.inscripcion.findFirst({
      where: { eventoId, participanteId: participante.id }
    });

    if (inscripcionExistente) {
       return { error: 'Ya estás inscripto en este evento.' };
    }

    // 6. Crear la inscripción definitiva
    const nuevaInscripcion = await prisma.inscripcion.create({
      data: { eventoId, participanteId: participante.id, rolId: rol.id }
    });

    // 7. Generar el QR
    const qrData = JSON.stringify({
      inscripcionId: nuevaInscripcion.id,
      dni: participante.dni,
      eventoId: eventoId
    });
    const qrImage = await QRCode.toDataURL(qrData);

    // 8. Enviar el correo con Nodemailer
    if (email && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      const evento = await prisma.evento.findUnique({ where: { id: eventoId } });

      await transporter.sendMail({
        from: `"Eventify" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Entrada Confirmada - ${evento?.nombre}`,
        html: `
          <div style="font-family: Arial, sans-serif; text-align: center; color: #333;">
            <h2 style="color: #f59e0b;">¡Hola ${nombre}! Tu inscripción fue exitosa.</h2>
            <p>Te esperamos en el evento <strong>${evento?.nombre}</strong>.</p>
            <p>Presentá este código QR en la entrada:</p>
            <img src="${qrImage}" alt="Código QR de Entrada" style="width: 250px; height: 250px; border-radius: 10px; border: 2px solid #f59e0b; margin: 20px 0;" />
            <p>¡Muchas gracias!</p>
          </div>
        `,
      });
    }

    return { success: true, message: '¡Inscripción exitosa! Te enviamos tu entrada por correo.' };

  } catch (error) {
    console.error('Error en auto-inscripción:', error);
    return { error: 'Ocurrió un error al procesar tu inscripción. Intentá de nuevo.' };
  }
}