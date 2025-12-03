import { ProductManager } from "../DAO/ProductManager.js";

class ProductService {
    constructor(dao) {
        this.dao = new dao();
    }

    async getAllProducts(params) {
        return await this.dao.get(params);
    }

    async getProductByID(pid) {
        return await this.dao.getByID(pid);
    }

    async createProduct(productData) {
        return await this.dao.create(productData);
    }

    async updateProduct(pid, productUpdate) {
        return await this.dao.update(pid, productUpdate);
    }

    async deleteProduct(pid) {
        return await this.dao.delete(pid);
    }
}

export const productService = new ProductService(ProductManager);