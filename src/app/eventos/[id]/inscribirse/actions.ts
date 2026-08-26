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

    // 1. Buscamos si ya existe un rol con ese texto exacto
    let rol = await prisma.rol.findFirst({
      where: { nombre: rolNombreTexto }
    });

    // 2. Si el rol no existe en la base de datos, lo creamos
    if (!rol) {
      rol = await prisma.rol.create({
        data: { nombre: rolNombreTexto }
      });
    }

    // 3. Buscar si el participante ya existe por DNI
    let participante = await prisma.participante.findUnique({ where: { dni } });

    // 4. Lo creamos o actualizamos
    if (!participante) {
      participante = await prisma.participante.create({
        data: { dni, nombre, apellido, email, celular, localidadId, fechaNacimiento }
      });
    } else {
      participante = await prisma.participante.update({
        where: { dni },
        data: { nombre, apellido, email, celular, localidadId, fechaNacimiento }
      });
    }

    // 5. Crear la inscripción (usando el ID del rol que encontramos o creamos)
    const nuevaInscripcion = await prisma.inscripcion.create({
      data: { eventoId, participanteId: participante.id, rolId: rol.id }
    });

    // 5. Generar el QR
    const qrData = JSON.stringify({
      inscripcionId: nuevaInscripcion.id,
      dni: participante.dni,
      eventoId: eventoId
    });
    const qrImage = await QRCode.toDataURL(qrData);

    // 6. Enviar el correo con Nodemailer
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