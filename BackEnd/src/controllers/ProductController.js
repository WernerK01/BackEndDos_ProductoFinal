import { productService } from '../services/ProductService.js';


async function getProducts(req, res) {
    try {
        const result = await productService.getAllProducts(req.query);
        res.status(200).json({ payload: result });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function getProductById(req, res) {
    try {
        const { pid } = req.params;
        const product = await productService.getProductById(pid);
        if (!product) return res.status(404).json({ message: `Product with ID ${pid} not found` });

        res.status(200).json({ payload: product });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function createProduct(req, res) {
    res.setHeader('Content-Type', 'application/json');

    if (!req.body) return res.status(400).json({ message: 'No data provided' });
    if (!Object.keys(req.body).every(key => ['title', 'description', 'price', 'category', 'stock', 'thumbnails'].includes(key))) return res.status(400).json({ message: 'Invalid fields provided' });
    if (!['title', 'description', 'price', 'category', 'stock'].every(field => field in req.body)) return res.status(400).json({ message: 'Missing required fields' });

    try {
        const productData = req.body;
        const newProduct = await productService.createProduct(productData);
        res.status(201).json({ payload: newProduct });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function updateProduct(req, res) {
    res.setHeader('Content-Type', 'application/json');

    if (!req.body) return res.status(400).json({ message: 'No data provided' });
    if (!Object.keys(req.body).every(key => ['title', 'description', 'price', 'category', 'stock', 'thumbnails'].includes(key))) return res.status(400).json({ message: 'Invalid fields provided' });

    try {
        const { pid } = req.params;
        const productUpdate = req.body;
        const updatedProduct = await productService.updateProduct(pid, productUpdate);
        res.status(200).json({ payload: updatedProduct });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function deleteProduct(req, res) {
    try {
        const { pid } = req.params;
        await productService.deleteProduct(pid);
        res.status(200).json({ message: `Product with ID ${pid} deleted successfully` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export const productController = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};