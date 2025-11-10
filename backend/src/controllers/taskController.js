import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export async function listTasks(req,res){
  const tasks = await prisma.task.findMany({ orderBy: { createdAt: 'desc' }});
  return res.json({ tasks });
}
