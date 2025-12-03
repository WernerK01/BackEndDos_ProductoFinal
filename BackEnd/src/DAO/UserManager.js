import { UserModel } from "./models/user.js";

export class UserManager {
    constructor() { }

    async create(userData) {
        try {
            return await UserModel.create(userData);
        } catch (error) {
            throw new Error(`Error creating user: ${error.message}`);
        }
    }

    async get(filter = {}) {
        try {
            return await UserModel.find(filter).lean();
        } catch (error) {
            throw new Error(`Error retrieving user: ${error.message}`);
        }
    }

    async update(userId, updateData) {
        try {
            return await UserModel.findByIdAndUpdate(userId, updateData, { new: true });
        } catch (error) {
            throw new Error(`Error updating user: ${error.message}`);
        }
    }

    async delete(userId) {
        try {
            return await UserModel.findByIdAndDelete(userId);
        } catch (error) {
            throw new Error(`Error deleting user: ${error.message}`);
        }
    }

    async findUserByResetToken(resetTokenHash) {
        try {
            const user = await UserModel.findOne({ resetToken: resetTokenHash });
            return user ? [user] : [];
        } catch (error) {
            throw new Error(`Error finding user by reset token: ${error.message}`);
        }
    }
}