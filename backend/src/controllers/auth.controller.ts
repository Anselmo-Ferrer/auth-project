import type { Request, Response, NextFunction } from "express";
import * as AuthService from '../services/auth.service'

const REFRESH_TOKEN_COOKIE = 'refresh_token'

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, password } = req.body

    const { user, accessToken, refreshToken } = await AuthService.registerUser(
      name,
      email,
      password
    )

    res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, cookieOptions)

    return res.status(201).json({ user, accessToken })
  } catch (err) {
    next(err)
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    const { user, accessToken, refreshToken } = await AuthService.loginUser(
      email,
      password
    );

    res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, cookieOptions)

    return res.status(200).json({ user, accessToken })
  } catch (err) {
    next(err)
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies[REFRESH_TOKEN_COOKIE];

    if (token) {
      await AuthService.logoutUser(token);
    }

    res.clearCookie(REFRESH_TOKEN_COOKIE, { httpOnly: true, sameSite: 'strict' })

    return res.status(200).json({ message: 'Logout realizado com sucesso' })
  } catch (err) {
    next(err);
  }
}