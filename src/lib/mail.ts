import nodemailer from 'nodemailer';
import QRCode from 'qrcode';

// Configuramos el transporte de correo (ejemplo usando Gmail)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function enviarMailConQR({
  emailDestino,
  nombreParticipante,
  nombreEvento,
  inscripcionId,
}: {
  emailDestino: string;
  nombreParticipante: string;
  nombreEvento: string;
  inscripcionId: number;
}) {
  if (!emailDestino) return; // Si no cargó email, no intentamos enviar nada

  try {
    // Definimos la URL base (en producción podés configurar NEXT_PUBLIC_APP_URL en tu .env)
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    
    // El QR ahora contiene el enlace web a la entrada digital de esa inscripción
    const qrData = `${baseUrl}/entradas/${inscripcionId}`;

    // 1. Generar el código QR en formato de imagen buffer con la URL
    const qrCodeImageBuffer = await QRCode.toBuffer(qrData, { type: 'png' });

    // 2. Configurar el correo electrónico
    const mailOptions = {
      from: `"Eventify" <${process.env.EMAIL_USER}>`,
      to: emailDestino,
      subject: `¡Inscripción confirmada para ${nombreEvento}!`,
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #09090b; color: #f4f4f5; padding: 30px; border-radius: 20px;">
          <h2 style="color: #f59e0b; text-transform: uppercase;">¡Hola, ${nombreParticipante}!</h2>
          <p>Tu inscripción al evento <strong>${nombreEvento}</strong> se ha completado con éxito.</p>
          <p>Escaneá este código QR en la entrada el día del evento para ver tu acreditación digital:</p>
          
          <div style="margin: 20px 0; background: #ffffff; padding: 15px; display: inline-block; border-radius: 10px;">
            <img src="cid:qrcode" alt="Código QR de Acceso" style="width: 200px; height: 200px;" />
          </div>

          <p style="font-size: 12px; color: #a1a1aa; margin-top: 20px;">
            Este correo fue generado automáticamente por Eventify. Guardá este mensaje.
          </p>
        </div>
      `,
      attachments: [
        {
          filename: 'qr-entrada.png',
          content: qrCodeImageBuffer,
          cid: 'qrcode', // Esto permite incrustar la imagen directamente en el HTML del correo
        },
      ],
    };

    // 3. Enviar el correo
    await transporter.sendMail(mailOptions);
    console.log(`Correo con QR enviado exitosamente a: ${emailDestino}`);
  } catch (error) {
    console.error('Error al enviar el correo con QR:', error);
  }
}