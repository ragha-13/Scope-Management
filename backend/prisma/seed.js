import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
async function main(){
  const pw = await bcrypt.hash('Test1234', 8);
  await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: { email: 'test@example.com', password: pw }
  });
  console.log('Seed done');
}
main().catch(e=>{ console.error(e); process.exit(1); }).finally(()=> prisma.$disconnect());
