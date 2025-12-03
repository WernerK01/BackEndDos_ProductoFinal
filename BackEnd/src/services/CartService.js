import { CartManager } from "../DAO/CartManager.js";
import { productService } from "./ProductService.js";

class CartService {
    constructor(dao, productService) {
        this.dao = new dao(productService);
    }

    async getAllCarts() {
        return await this.dao.getAllCarts();
    }

    async getCartByUserID(uid) {
        return await this.dao.getCartByUserID(uid);
    }

    async getProductsFromCartByID(cid) {
        return await this.dao.getProductsFromCartByID(cid);
    }

    async createCart(uid) {
        return await this.dao.createCart(uid);
    }

    async addProductByID(uid, pid) {
        const product = await productService.getProductByID(pid);
        if (product.stock <= 0) throw new Error(`Product ${pid} is out of stock`);
        product.stock -= 1;
        await productService.updateProduct(pid, { stock: product.stock });

        return await this.dao.addProductByID(uid, pid);
    }

    async deleteProductByID(uid, pid) {
        const product = await productService.getProductByID(pid);
        const cart = await this.dao.getCartByUserID(uid);

        product.stock += cart.products.find(item => item.product.toString() === pid)?.quantity || 0;
        await productService.updateProduct(pid, { stock: product.stock });

        return await this.dao.deleteProductByID(uid, pid);
    }

    async updateProductQuantity(uid, pid, quantity) {
        const product = await productService.getProductByID(pid);
        if (product.stock < quantity) throw new Error(`Insufficient stock for product ${pid}`);
        product.stock -= quantity;
        await productService.updateProduct(pid, { stock: product.stock });

        return await this.dao.updateProductByID(uid, pid, quantity);
    }

    async deleteAllProducts(uid) {
        return await this.dao.deleteAllProducts(uid);
    }
}

export const cartService = new CartService(CartManager, productService);