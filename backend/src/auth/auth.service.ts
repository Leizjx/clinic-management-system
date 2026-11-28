
import {
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/schema.service';
import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import * as argon2 from 'argon2';

interface RefreshTokenPayload {
    sub: number;
    sid: string;
    jti: string;
}

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
    ) { }

    // 1. Xác thực tài khoản
    async validateUser(email: string, password: string) {
        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user || !user.isActive) {
            throw new UnauthorizedException(
                'Email hoặc mật khẩu không chính xác',
            );
        }

        const isPasswordValid = await argon2.verify(
            user.passwordHash,
            password,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException(
                'Email hoặc mật khẩu không chính xác',
            );
        }

        const { passwordHash, ...safeUser } = user;
        return safeUser;
    }

    // 2. Tạo Access Token và Refresh Token
    private async generateTokens(
        userId: number,
        role: string,
        sessionId: string,
    ) {
        const accessSecret = process.env.JWT_ACCESS_SECRET;
        const refreshSecret = process.env.JWT_REFRESH_SECRET;

        if (!accessSecret || !refreshSecret) {
            throw new Error('JWT secrets are not configured');
        }

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(
                {
                    sub: userId,
                    role,
                    sid: sessionId,
                },
                {
                    secret: accessSecret,
                    expiresIn: '15m',
                },
            ),

            this.jwtService.signAsync(
                {
                    sub: userId,
                    sid: sessionId,
                    jti: randomUUID(),
                },
                {
                    secret: refreshSecret,
                    expiresIn: '7d',
                },
            ),
        ]);

        return {
            accessToken,
            refreshToken,
        };
    }

    // 3. Tạo dấu vân tay Refresh Token
    private hashRefreshToken(token: string): string {
        const secret = process.env.JWT_REFRESH_SECRET;

        if (!secret) {
            throw new Error('JWT_REFRESH_SECRET is not configured');
        }

        return createHmac('sha256', secret)
            .update(token)
            .digest('hex');
    }

    // 4. Xác minh Refresh Token
    private async verifyRefreshToken(
        refreshToken: string,
    ): Promise<RefreshTokenPayload> {
        const secret = process.env.JWT_REFRESH_SECRET;

        if (!secret) {
            throw new Error('JWT_REFRESH_SECRET is not configured');
        }

        let payload: RefreshTokenPayload;

        try {
            payload =
                await this.jwtService.verifyAsync<RefreshTokenPayload>(
                    refreshToken,
                    { secret },
                );
        } catch {
            throw new UnauthorizedException(
                'Refresh Token không hợp lệ hoặc đã hết hạn',
            );
        }

        if (
            !Number.isInteger(payload.sub) ||
            typeof payload.sid !== 'string' ||
            !payload.sid ||
            typeof payload.jti !== 'string' ||
            !payload.jti
        ) {
            throw new UnauthorizedException(
                'Refresh Token không hợp lệ',
            );
        }

        return payload;
    }

    // 5. Đăng nhập
    async login(email: string, password: string) {
        const user = await this.validateUser(email, password);

        const session = await this.prisma.refreshSession.create({
            data: {
                userId: user.id,
                tokenHash: `pending:${randomBytes(32).toString('hex')}`,
                expiresAt: new Date(
                    Date.now() + 7 * 24 * 60 * 60 * 1000,
                ),
            },
        });

        try {
            const tokens = await this.generateTokens(
                user.id,
                user.role,
                session.id,
            );

            const tokenHash = this.hashRefreshToken(
                tokens.refreshToken,
            );

            await this.prisma.refreshSession.update({
                where: { id: session.id },
                data: { tokenHash },
            });

            return {
                ...tokens,
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                },
            };
        } catch (error) {
            await this.prisma.refreshSession.deleteMany({
                where: { id: session.id },
            });

            throw error;
        }
    }

    // 6. Làm mới token và vô hiệu hóa token cũ
    async refresh(refreshToken: string) {
        const payload = await this.verifyRefreshToken(refreshToken);

        const session = await this.prisma.refreshSession.findUnique({
            where: { id: payload.sid },
            include: { user: true },
        });

        if (
            !session ||
            session.userId !== payload.sub ||
            session.revokedAt ||
            session.expiresAt <= new Date() ||
            !session.user.isActive
        ) {
            throw new UnauthorizedException(
                'Phiên đăng nhập không hợp lệ hoặc đã hết hạn',
            );
        }

        const oldHash = this.hashRefreshToken(refreshToken);

        if (session.tokenHash !== oldHash) {
            throw new UnauthorizedException(
                'Refresh Token đã được sử dụng hoặc không hợp lệ',
            );
        }

        const tokens = await this.generateTokens(
            session.user.id,
            session.user.role,
            session.id,
        );

        const newHash = this.hashRefreshToken(
            tokens.refreshToken,
        );

        const result = await this.prisma.refreshSession.updateMany({
            where: {
                id: session.id,
                userId: payload.sub,
                tokenHash: oldHash,
                revokedAt: null,
                expiresAt: { gt: new Date() },
            },
            data: {
                tokenHash: newHash,
                expiresAt: new Date(
                    Date.now() + 7 * 24 * 60 * 60 * 1000,
                ),
            },
        });

        if (result.count !== 1) {
            throw new UnauthorizedException(
                'Refresh Token đã được sử dụng',
            );
        }

        return tokens;
    }

    // 7. Đăng xuất và thu hồi phiên đăng nhập
    async logout(refreshToken: string) {
        const payload = await this.verifyRefreshToken(refreshToken);

        const tokenHash = this.hashRefreshToken(refreshToken);

        const result = await this.prisma.refreshSession.updateMany({
            where: {
                id: payload.sid,
                userId: payload.sub,
                tokenHash,
                revokedAt: null,
            },
            data: {
                revokedAt: new Date(),
            },
        });

        if (result.count !== 1) {
            throw new UnauthorizedException(
                'Phiên đăng nhập không hợp lệ hoặc đã bị thu hồi',
            );
        }

        return {
            message: 'Đăng xuất thành công',
        };
    }
}
