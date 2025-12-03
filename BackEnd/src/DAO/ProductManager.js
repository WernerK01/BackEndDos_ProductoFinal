import { ProductModel } from "./models/product.js";
import { port } from "../utils/index.js";

export class ProductManager {
    constructor() { }

    async get(params) {
        const paginate = {
            page: params.page ? parseInt(params.page) : 1,
            limit: params.limit ? parseInt(params.limit) : 10,
        }

        if (params.sort && (params.sort === 'asc' || params.sort === 'desc')) paginate.sort = { price: params.sort }

        const products = await ProductModel.paginate({}, paginate);

        products.prevLink = products.hasPrevPage ? `http://localhost:${port}/products?page=${products.prevPage}` : null;
        products.nextLink = products.hasNextPage ? `http://localhost:${port}/products?page=${products.nextPage}` : null;

        if (products.prevLink && paginate.limit !== 10) products.prevLink += `&limit=${paginate.limit}`
        if (products.nextLink && paginate.limit !== 10) products.nextLink += `&limit=${paginate.limit}`

        if (products.prevLink && paginate.sort) products.prevLink += `&sort=${params.sort}`
        if (products.nextLink && paginate.sort) products.nextLink += `&sort=${params.sort}`

        return products;
    }

    async getByID(pid) {
        const product = await ProductModel.findOne({ _id: pid });

        if (!product) throw new Error(`Product ${pid} doesn't exist`);

        return product;
    }

    async create(product) {
        const { title, description, price, stock, category, thumbnails } = product;

        if (!title || !description || !price || !stock || !category) {
            throw new Error('Error creating product: Missing required fields');
        }

        return await ProductModel.create({ title, description, price, stock, category, thumbnails });
    }

    async update(pid, productUpdate) {
        return await ProductModel.updateOne({ _id: pid }, productUpdate);
    }

    async delete(pid) {
        const result = await ProductModel.deleteOne({ _id: pid });

        if (result.deletedCount === 0) throw new Error(`Product ${pid} doesn't exist`);

        return result;
    }
}