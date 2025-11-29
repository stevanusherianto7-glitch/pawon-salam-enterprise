import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const getBirthdayToday = (year: number) => {
    const today = new Date();
    return `${year}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
};

const EMPLOYEES = [
    {
        id: 'super-admin',
        name: 'Super Admin (Demo)',
        email: 'admin@pawonsalam.com',
        phone: '08888888888',
        pin: '123456',
        address: 'System',
        role: 'SUPER_ADMIN',
        department: 'IT Support Sistem',
        area: 'FOH',
        avatarUrl: 'https://ui-avatars.com/api/?name=Super+Admin&background=EF4444&color=fff',
        birthDate: '1990-01-01',
        joinDate: '2020-01-01'
    },
    {
        id: 'emp-001',
        name: 'Dr. Veronica Dhian Rusnasari SpPD, M.MRS',
        email: 'veronica@pawonsalam.com',
        phone: '081325736911',
        pin: '123456',
        address: 'Semarang',
        role: 'BUSINESS_OWNER',
        department: 'Business Owner',
        area: 'FOH',
        avatarUrl: 'https://ui-avatars.com/api/?name=Veronica+Dhian&background=E87722&color=fff',
        birthDate: '1980-05-20',
        joinDate: '2020-01-01'
    },
    {
        id: 'emp-003',
        name: 'Ana Jumnanik',
        email: 'ana@pawonsalam.com',
        phone: '085640028589',
        pin: '123456',
        address: 'Semarang',
        role: 'HR_MANAGER',
        department: 'Human Resources Manager',
        area: 'FOH',
        avatarUrl: 'https://ui-avatars.com/api/?name=Ana+Jumnanik&background=E87722&color=fff',
        birthDate: '1985-03-15',
        joinDate: '2021-03-01'
    },
    {
        id: 'emp-002',
        name: 'Boston Endi Sitompul',
        email: 'boston@pawonsalam.com',
        phone: '082312398289',
        pin: '123456',
        role: 'FINANCE_MANAGER',
        department: 'Finance Manager',
        area: 'FOH',
        avatarUrl: 'https://ui-avatars.com/api/?name=Boston+Endi&background=random',
        birthDate: '1992-08-10',
        joinDate: '2021-05-15'
    },
    {
        id: 'emp-005',
        name: 'Wawan',
        email: 'herwandi@pawonsalam.com',
        phone: '085219481806',
        pin: '123456',
        role: 'RESTAURANT_MANAGER',
        department: 'Resto Manager',
        area: 'FOH',
        avatarUrl: 'https://ui-avatars.com/api/?name=Wawan&background=random',
        birthDate: getBirthdayToday(1990),
        joinDate: '2022-01-10'
    },
    {
        id: 'emp-mkt',
        name: 'Anto',
        email: 'stepanus@pawonsalam.com',
        phone: '082125265827',
        pin: '123456',
        role: 'MARKETING_MANAGER',
        department: 'Marketing Manager',
        area: 'FOH',
        avatarUrl: 'https://ui-avatars.com/api/?name=Anto&background=random',
        birthDate: '1993-11-22',
        joinDate: '2022-02-20'
    },
    {
        id: 'emp-006',
        name: 'Ardian',
        email: 'ardian@pawonsalam.com',
        phone: '081313042461',
        pin: '123456',
        role: 'EMPLOYEE',
        department: 'Assisten Chef',
        area: 'BOH',
        avatarUrl: 'https://ui-avatars.com/api/?name=Ardian&background=random',
        birthDate: '1998-07-12',
        joinDate: '2023-06-01'
    },
    {
        id: 'emp-008',
        name: 'Imam',
        email: 'imam@pawonsalam.com',
        phone: '083872098579',
        pin: '123456',
        role: 'EMPLOYEE',
        department: 'Cook Helper',
        area: 'BOH',
        avatarUrl: 'https://ui-avatars.com/api/?name=Imam&background=random',
        birthDate: '2000-02-28',
        joinDate: '2023-07-15'
    },
    {
        id: 'emp-007',
        name: 'Farhan',
        email: 'farhan@pawonsalam.com',
        phone: '082117055306',
        pin: '123456',
        role: 'EMPLOYEE',
        department: 'Waiter',
        area: 'FOH',
        avatarUrl: 'https://ui-avatars.com/api/?name=Farhan&background=random',
        birthDate: getBirthdayToday(1999),
        joinDate: '2023-08-01'
    },
    {
        id: 'emp-009',
        name: 'Fauzan',
        email: 'fauzan@pawonsalam.com',
        phone: '088802116155',
        pin: '123456',
        role: 'EMPLOYEE',
        department: 'Waiter',
        area: 'FOH',
        avatarUrl: 'https://ui-avatars.com/api/?name=Fauzan&background=random',
        birthDate: '1999-09-09',
        joinDate: '2023-09-10'
    },
    {
        id: 'emp-010',
        name: 'Andi',
        email: 'andi@pawonsalam.com',
        phone: '083116714646',
        pin: '123456',
        role: 'EMPLOYEE',
        department: 'Waiter',
        area: 'FOH',
        avatarUrl: 'https://ui-avatars.com/api/?name=Andi&background=random',
        birthDate: '1996-12-12',
        joinDate: '2023-10-05'
    }
];

async function main() {
    console.log('Start seeding...');

    for (const emp of EMPLOYEES) {
        const exists = await prisma.employee.findUnique({ where: { email: emp.email } });
        if (!exists) {
            await prisma.employee.create({
                data: emp
            });
            console.log(`Created user: ${emp.name}`);
        } else {
            await prisma.employee.update({
                where: { email: emp.email },
                data: {
                    joinDate: emp.joinDate,
                    birthDate: emp.birthDate // Ensure birthDate is also synced if missing
                }
            });
            console.log(`User updated: ${emp.name}`);
        }
    }

    console.log('Seeding finished.');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
