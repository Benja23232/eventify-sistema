import { cookies } from 'next/headers';
import prisma from './prisma';

export async function getSession() {
  const cookieStore = await cookies();
  const adminId = cookieStore.get('admin_id')?.value;

  if (!adminId) return null;

  try {
    const admin = await prisma.admin.findUnique({
      where: { id: parseInt(adminId) },
      include: { localidad: true }
    });

    return admin;
  } catch (error) {
    return null; // <--- Cambiado de false a null
  }
}