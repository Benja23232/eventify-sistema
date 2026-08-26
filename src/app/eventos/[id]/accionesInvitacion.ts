'use server';

import prisma from '@/lib/prisma';
import nodemailer from 'nodemailer';

export async function enviarInvitacionAction(prevState: any, formData: FormData) {
  try {
    const eventoId = parseInt(formData.get('eventoId') as string);
    const email = formData.get('email') as string;

    const evento = await prisma.evento.findUnique({ where: { id: eventoId } });
    if (!evento) return { error: 'Evento no encontrado' };

    // Tomamos la URL base (localhost o Vercel) y armamos el link
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const linkInscripcion = `${baseUrl}/eventos/${eventoId}/inscribirse`;

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return { error: 'Faltan las credenciales de correo en el sistema.' };
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Diseño del correo de invitación
    await transporter.sendMail({
      from: `"Eventify" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Invitación Exclusiva - ${evento.nombre}`,
      html: `
        <div style="font-family: Arial, sans-serif; text-align: center; color: #333; max-width: 500px; margin: auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 15px;">
          <h2 style="color: #f59e0b;">¡Estás invitado/a! 🎉</h2>
          <p>Has sido seleccionado para participar del evento <strong>${evento.nombre}</strong>.</p>
          <p>Para confirmar tu asistencia y recibir tu código QR oficial de entrada, por favor completá tus datos haciendo clic en el siguiente botón:</p>
          
          <a href="${linkInscripcion}" style="display: inline-block; background-color: #f59e0b; color: #fff; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: bold; margin: 25px 0;">
            Confirmar mi Asistencia
          </a>
          
          <p style="font-size: 12px; color: #888;">Si el botón no funciona, copiá y pegá este enlace en tu navegador:</p>
          <p style="font-size: 12px; color: #555; word-break: break-all;">
            <a href="${linkInscripcion}">${linkInscripcion}</a>
          </p>
        </div>
      `,
    });

    return { success: true, message: `Invitación enviada correctamente a ${email}` };

  } catch (error) {
    console.error('Error enviando invitación:', error);
    return { error: 'Hubo un problema al enviar la invitación.' };
  }
}