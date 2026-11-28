import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
    if (process.env.NODE_ENV === 'production') {
        throw new Error(
            'Không được chạy seed-staff trong production',
        );
    }

    const email = process.env.STAFF_EMAIL?.trim().toLowerCase();
    const password = process.env.STAFF_PASSWORD;
    const roleInput = process.env.STAFF_ROLE;

    if (!email || !password || !roleInput) {
        throw new Error(
            'Thiếu STAFF_EMAIL, STAFF_PASSWORD hoặc STAFF_ROLE',
        );
    }

    if (password.length < 12) {
        throw new Error(
            'Mật khẩu phải có ít nhất 12 ký tự',
        );
    }

    if (!Object.values(Role).includes(roleInput as Role)) {
        throw new Error('Vai trò không hợp lệ');
    }

    const role = roleInput as Role;

    // Chỉ cho phép seed nhân viên để kiểm thử RBAC.
    if (role === Role.ADMIN) {
        throw new Error(
            'Không tạo ADMIN bằng script seed-staff',
        );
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
            role,
            isActive: true,
        },
        select: {
            id: true,
            email: true,
            role: true,
        },
    });

    console.log('Tạo tài khoản nhân viên thành công:', user);
}

main()
    .catch((error) => {
        console.error('Seed nhân viên thất bại:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
