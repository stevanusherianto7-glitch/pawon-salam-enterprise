import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function resetDevices() {
    try {
        // Reset Wawan
        await prisma.employee.update({
            where: { phone: '085219481806' },
            data: { deviceId: null }
        });
        console.log("Reset Wawan's device.");

        // Reset Staff
        await prisma.employee.update({
            where: { phone: '081313042461' },
            data: { deviceId: null }
        });
        console.log("Reset Staff's device.");
    } catch (e) {
        console.error("Error resetting devices:", e);
    } finally {
        await prisma.$disconnect();
    }
}

resetDevices();
