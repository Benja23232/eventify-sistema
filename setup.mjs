import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('123456', 10);
  await prisma.admin.create({
    data: {
      email: 'admin@eventify.com', // Podés cambiarlo por tu correo
      password: hash,
      roles: ['ROLE_SUPER_ADMIN']
    }
  });
  console.log('✅ ¡Super Admin creado con éxito en la nube!');
}

main().catch(console.error).finally(() => prisma.$disconnect());