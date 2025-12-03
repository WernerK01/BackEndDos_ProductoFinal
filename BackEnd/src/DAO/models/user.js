import { Schema, model } from 'mongoose';

const userSchema = new Schema({
    first_name: { type: String, required: true },
    last_name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    age: { type: Number, required: false, default: null },
    password: { type: String, required: true },
    role: {
        type: String, required: true, enum: ['user' /* carrito */,
            'support' /* ver carrito del usuario e info del mismo */,
            'manager' /* perms del support + abm productos */,
            'admin' /* perms del support y manager + gestión de roles */
        ], default: 'user'
    },
    resetToken: { type: String, default: null },
    resetTokenExpires: { type: Date, default: null }
}, { timestamps: true });

export const UserModel = model('user', userSchema);