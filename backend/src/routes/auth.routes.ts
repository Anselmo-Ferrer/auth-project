import * as AuthController from '../controllers/auth.controller'
import { Router } from "express";
import { loginLimiter } from '../middlewares/rateLimiter';
import { authenticate } from '../middlewares/authenticate';

const router = Router();

router.post('/register', AuthController.register);
router.post('/login', loginLimiter, AuthController.login);

// router.post('/refresh', AuthController.refresh);

router.post('/logout', authenticate, AuthController.logout);

// router.post('/forgot-password', AuthController.forgotPassword)
// router.post('/reset-password', AuthController.resetPassword)

export default router