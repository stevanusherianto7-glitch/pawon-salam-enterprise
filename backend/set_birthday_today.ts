import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function setBirthday() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const birthdayStr = `1990-${month}-${day}`; // Year doesn't matter for match

    try {
        await prisma.employee.update({
            where: { phone: '085219481806' },
            data: { birthDate: birthdayStr }
        });
        console.log(`Set Wawan's birthday to ${birthdayStr}`);
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

setBirthday();
