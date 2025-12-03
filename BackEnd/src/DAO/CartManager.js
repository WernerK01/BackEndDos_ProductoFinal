import { cartModel } from "./models/cart.js";

export class CartManager {

    constructor(productManager) {
        this.productManager = productManager;
    }

    async getAllCarts() {
        return cartModel.find();
    }

    async getCartByUserID(uid) {
        let cart = await cartModel.findOne({ user: uid }).populate('products.product');
        if (!cart) cart = await this.createCart(uid);
        return cart;
    }

    async getProductsFromCartByID(cid) {
        const cart = await cartModel.findOne({ _id: cid }).populate('products.product');
        if (!cart) throw new Error(`Cart ${cid} doesn't exist`);
        return cart;
    }

    async createCart(uid) {
        const existingCart = await cartModel.findOne({ user: uid });
        if (existingCart) throw new Error(`Cart for user ${uid} already exists`);
        return await cartModel.create({ user: uid, products: [] });
    }

    async addProductByID(uid, pid) {
        await this.productManager.getProductByID(pid);

        const cart = await cartModel.findOne({ user: uid });
        if (!cart) throw new Error(`The user ${uid} doesn't have a cart`);

        let i = null;
        const result = cart.products.filter(
            (item, index) => {
                if (item.product.toString() === pid) i = index;
                return item.product.toString() === pid;
            }
        );

        if (result.length > 0) {
            cart.products[i].quantity += 1;
        } else {
            cart.products.push({
                product: pid,
                quantity: 1
            });
        }
        await cartModel.updateOne({ user: uid }, { products: cart.products });
        return await this.getProductsFromCartByID(cart._id);
    }

    async deleteProductByID(uid, pid) {
        await this.productManager.getProductByID(pid);
        const cart = await cartModel.findOne({ user: uid });
        if (!cart) throw new Error(`The user ${uid} doesn't have a cart`);

        let i = null;
        const newProducts = cart.products.filter(item => item.product.toString() !== pid);

        await cartModel.updateOne({ user: uid }, { products: newProducts });
        return await this.getProductsFromCartByID(cart._id);
    }

    async updateProductByID(uid, pid, quantity) {
        if (!quantity || isNaN(parseInt(quantity))) throw new Error(`Invalid quantity value`);

        await this.productManager.getProductByID(pid);
        const cart = await cartModel.findOne({ user: uid });
        if (!cart) throw new Error(`The user ${uid} doesn't have a cart`);

        let i = null;
        const result = cart.products.filter(
            (item, index) => {
                if (item.product.toString() === pid) i = index;
                return item.product.toString() === pid;
            }
        );

        if (result.length === 0) throw new Error(`Product ${pid} not found in user ${uid} cart`);

        cart.products[i].quantity = parseInt(quantity);

        await cartModel.updateOne({ user: uid }, { products: cart.products });
        return await this.getProductsFromCartByID(cart._id);
    }

    async deleteAllProducts(uid) {
        const cart = await cartModel.findOneAndUpdate({ user: uid }, { products: [] });
        return await this.getProductsFromCartByID(cart._id)
    }
}