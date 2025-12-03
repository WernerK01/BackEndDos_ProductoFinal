import { Router } from 'express';
import { CartController } from '../controllers/CartController.js';
import { authenticate, authorize } from '../middlewares/auth.js';
export const CartRoute = Router();

CartRoute.get('/', authenticate, authorize('admin'), CartController.getCarts);
CartRoute.get('/user', authenticate, authorize('user'), CartController.getUserCart);
CartRoute.get('/:uid', authenticate, authorize('admin', 'support'), CartController.getCart);
CartRoute.post('/', authenticate, authorize('user'), CartController.createCart);
CartRoute.post('/product/:pid', authenticate, authorize('user'), CartController.addProductToCart);
CartRoute.delete('/product/:pid', authenticate, authorize('user'), CartController.deleteProductFromCart);
CartRoute.put('/product/:pid', authenticate, authorize('user'), CartController.updateProductQuantity);
CartRoute.delete('/', authenticate, authorize('user'), CartController.clearCart);