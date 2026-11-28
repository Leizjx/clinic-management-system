import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
        throw new Error('Thiếu ADMIN_EMAIL hoặc ADMIN_PASSWORD');
    }

    if (password.length < 12) {
        throw new Error('Mật khẩu ADMIN phải có ít nhất 12 ký tự');
    }

    const existingUser = await prisma.user.findUnique({
        where: { email },
    });

    if (existingUser) {
        console.log('Tài khoản đã tồn tại. Không tạo lại.');
        return;
    }

    const passwordHash = await argon2.hash(password);

    const user = await prisma.user.create({
        data: {
            email,
            passwordHash,
            role: Role.ADMIN,
            isActive: true,
        },
        select: {
            id: true,
            email: true,
            role: true,
        },
    });

    console.log('Tạo ADMIN thành công:', user);
}

main()
    .catch((error) => {
        console.error('Seed ADMIN thất bại:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
