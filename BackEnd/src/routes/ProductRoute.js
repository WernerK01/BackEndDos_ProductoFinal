import { Router } from 'express';
import { productController } from '../controllers/ProductController.js';
import { authenticate, authorize } from '../middlewares/auth.js';
export const ProductRoute = Router();


ProductRoute.get('/', productController.getProducts);
ProductRoute.get('/:pid', productController.getProductById);
ProductRoute.post('/', authenticate, authorize('manager'), productController.createProduct);
ProductRoute.put('/:pid', authenticate, authorize('manager'), productController.updateProduct);
ProductRoute.delete('/:pid', authenticate, authorize('admin'), productController.deleteProduct);