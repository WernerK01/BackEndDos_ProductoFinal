import { Router } from 'express';
import { UserController } from '../controllers/UserController.js';
import { authenticate, authorize } from '../middlewares/auth.js';
export const UserRoute = Router();

UserRoute.post('/register', UserController.register);
UserRoute.post('/login', UserController.login);
UserRoute.post('/logout', authenticate, UserController.logout);
UserRoute.get('/profile', authenticate, UserController.getProfile);
UserRoute.put('/profile', authenticate, UserController.updateProfile);
UserRoute.delete('/:uid', authenticate, authorize('support'), UserController.deleteUser);
UserRoute.get('/', authenticate, authorize('manager'), UserController.getUsers);
UserRoute.put('/:uid/role', authenticate, authorize('admin'), UserController.updateUserRole);
UserRoute.post('/check-email', UserController.checkEmail);
UserRoute.post('/request-reset-by-email', UserController.requestResetByEmail);
UserRoute.post('/request-reset', authenticate, UserController.requestPasswordReset);
UserRoute.post('/reset-password', UserController.resetPassword);