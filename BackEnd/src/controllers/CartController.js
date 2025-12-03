import { cartService } from '../services/CartService.js';
import { userService } from '../services/UserService.js';

async function getCarts(req, res) {
    try {
        const result = await cartService.getAllCarts(req.query);
        res.status(200).json({ payload: result });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function getUserCart(req, res) {
    try {
        let cart = await cartService.getCartByUserID(req.user._id);
        if (!cart) cart = await cartService.createCart(req.user._id);
        res.status(200).json({ payload: cart });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function getCart(req, res) {
    try {
        const { uid } = req.params;

        const user = await userService.getUserByID(uid);
        if (!user || user.length === 0) return res.status(404).json({ message: `User with ID ${uid} not found` });
        if (['support', 'manager', 'admin'].includes(user[0].role)) return res.status(403).json({ message: 'The staff does not have a cart' });

        const cart = await cartService.getCartByUserID(uid)
        if (!cart) return res.status(404).json({ message: `Cart with ID ${cid} not found` });
        res.status(200).json({ payload: cart });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function createCart(req, res) {
    try {
        const newCart = await cartService.createCart(req.user._id);
        res.status(201).json({ payload: newCart });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function addProductToCart(req, res) {
    try {
        const { pid } = req.params;
        const updatedCart = await cartService.addProductByID(req.user._id, pid);
        res.status(200).json({ payload: updatedCart });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function deleteProductFromCart(req, res) {
    try {
        const { pid } = req.params;
        const updatedCart = await cartService.deleteProductByID(req.user._id, pid);
        res.status(200).json({ payload: updatedCart });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function updateProductQuantity(req, res) {
    try {
        const { pid } = req.params;
        const updatedCart = await cartService.updateProductQuantity(req.user._id, pid, req.body?.quantity ?? 1);
        res.status(200).json({ payload: updatedCart });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function clearCart(req, res) {
    try {
        const updatedCart = await cartService.deleteAllProducts(req.user._id);
        res.status(200).json({ payload: updatedCart });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export const CartController = {
    getCarts,
    getUserCart,
    getCart,
    createCart,
    addProductToCart,
    deleteProductFromCart,
    updateProductQuantity,
    clearCart
};