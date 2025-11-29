import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function listEmployees() {
    try {
        const employees = await prisma.employee.findMany();
        console.log("Total Employees:", employees.length);
        employees.forEach(e => {
            console.log(`- ${e.name} (${e.phone}) [${e.role}]`);
        });
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

listEmployees();
