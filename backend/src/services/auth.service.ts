import { prisma } from "../config/prisma";
import { compare, hash } from "../utils/hash";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";

export async function registerUser(name: string, email: string, password: string) {
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    throw new AppError('Email already registered', 409);
  }

  const hashedPassword = await hash(password);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true
    }
  })

  const accessToken = signAccessToken({ sub: user.id })
  const refreshToken = signRefreshToken({ sub: user.id })

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 dias
    },
  })

  return { user, accessToken, refreshToken }
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  const passwordMatch = await compare(password, user.password);

  if (!passwordMatch) {
    throw new AppError('Invalid credentials', 401);
  }

  const accessToken = signAccessToken({ sub: user.id });
  const refreshToken = signRefreshToken({ sub: user.id });

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    }
  })

  const { password: _, ...userWithoutPassword } = user

  return { user: userWithoutPassword, accessToken, refreshToken }
}

export async function refreshAccessToken(token: string) {
  // Verifica se o token é válido criptograficamente
  const payload = verifyRefreshToken(token)

  // Verifica se o token existe no banco e não expirou
  const storedToken = await prisma.refreshToken.findUnique({
    where: { token },
  })

  if (!storedToken || storedToken.expiresAt < new Date()) {
    throw new AppError('Refresh token inválido ou expirado', 401)
  }

  // Refresh token rotation: invalida o token antigo e gera um novo
  await prisma.refreshToken.delete({ where: { token } })

  const newAccessToken = signAccessToken({ sub: payload.sub })
  const newRefreshToken = signRefreshToken({ sub: payload.sub })

  await prisma.refreshToken.create({
    data: {
      token: newRefreshToken,
      userId: payload.sub,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  })

  return { accessToken: newAccessToken, refreshToken: newRefreshToken }
}

export async function logoutUser(token: string) {
  await prisma.refreshToken.deleteMany({ where: { token } })
}