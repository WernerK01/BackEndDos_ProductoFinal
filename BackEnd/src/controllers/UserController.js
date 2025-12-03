import { userService } from "../services/UserService.js";
import { generateHash, validateHash, generateToken } from "../utils/index.js";

async function register(req, res) {
    res.setHeader('Content-Type', 'application/json');

    if (!req.body) return res.status(400).json({ message: 'No data provided' });
    if (!Object.keys(req.body).every(key => ['first_name', 'last_name', 'email', 'password', 'age', 'role'].includes(key))) return res.status(400).json({ message: 'Invalid fields provided' });
    if (['first_name', 'last_name', 'email', 'password'].some(field => !req.body[field])) return res.status(400).json({ message: 'Missing required fields' });


    try {
        const userData = req.body;

        if (userData.role && !['user', 'support', 'manager', 'admin'].includes(userData.role)) return res.status(400).json({ message: 'Invalid role provided' });

        userData.password = generateHash(userData.password);
        const newUser = await userService.createUser(userData);

        res.status(201).json({ payload: newUser });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function login(req, res) {
    res.setHeader('Content-Type', 'application/json');

    if (!req.body) return res.status(400).json({ message: 'No data provided' });
    if (!Object.keys(req.body).every(key => ['email', 'password'].includes(key))) return res.status(400).json({ message: 'Invalid fields provided' });
    if (['email', 'password'].some(field => !req.body[field])) return res.status(400).json({ message: 'Missing required fields' });

    try {
        const { email, password } = req.body;
        const user = await userService.getUserByEMail(email);

        if (user.length === 0 || !validateHash(password, user[0].password)) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        delete user.password;
        const token = generateToken(user[0]);
        res.status(200).json({ payload: { token, user: user[0] } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function logout(req, res) {
    res.setHeader('Content-Type', 'application/json');
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ message: 'Error logging out', error: err.message });
        }
        return res.status(200).json({ message: 'Logout successfully' });
    });
}

async function getUsers(req, res) {
    res.setHeader('Content-Type', 'application/json');
    try {
        const users = await userService.getUsers();

        users.forEach(user => { delete user.password; });

        res.status(200).json({ payload: users });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function getProfile(req, res) {
    res.setHeader('Content-Type', 'application/json');
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    try {
        const user = await userService.getUserByID(req.user._id);
        if (user.length === 0) return res.status(404).json({ message: `User with ID ${req.user._id} not found` });

        delete user[0].password;

        res.status(200).json({ payload: user[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function updateProfile(req, res) {

    res.setHeader('Content-Type', 'application/json');

    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    if (!req.body) return res.status(400).json({ message: 'No data provided' });
    if (!Object.keys(req.body).every(key => ['first_name', 'last_name', 'password', 'age'].includes(key))) return res.status(400).json({ message: 'Invalid fields provided' });

    try {
        const updateData = req.body;

        const oldUser = await userService.getUserByID(req.user._id);
        if (!oldUser && oldUser.length === 0) return res.status(404).json({ message: `User with ID ${req.user._id} not found` });

        if (updateData.password && oldUser[0].password != updateData.password) {
            updateData.password = generateHash(updateData.password);
        }

        const updatedUser = await userService.updateUser(req.user._id, updateData);
        delete updatedUser.password;

        res.status(200).json({ payload: updatedUser });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log(error)
    }
}

async function updateUserRole(req, res) {
    res.setHeader('Content-Type', 'application/json');

    if (!req.body) return res.status(400).json({ message: 'No data provided' });
    if (!Object.keys(req.body).every(key => ['role'].includes(key))) return res.status(400).json({ message: 'Invalid fields provided' });

    try {
        const { uid } = req.params;
        const { role } = req.body;
        if (!['user', 'support', 'manager', 'admin'].includes(role)) return res.status(400).json({ message: 'Invalid role provided' });

        const updatedUser = await userService.updateUser(uid, { role });
        delete updatedUser.password;

        res.status(200).json({ payload: updatedUser });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function deleteUser(req, res) {
    try {
        const { uid } = req.params;
        if (uid === req.user._id.toString()) return res.status(400).json({ message: 'You cannot delete your own account' });

        const user = await userService.getUserByID(uid);
        if (user.length === 0) return res.status(404).json({ message: `User with ID ${uid} not found` });
        if(user.role === 'admin') {
            const adminUsers = await userService.getUsers({ role: 'admin' });
            if (adminUsers.length <= 1) {
                return res.status(400).json({ message: 'Cannot delete the last admin user' });
            }
        }

        const deletedUser = await userService.deleteUser(uid);
        res.status(200).json({ payload: deletedUser });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function requestPasswordReset(req, res) {
    res.setHeader('Content-Type', 'application/json');
    try {
        if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
        
        const resetToken = await userService.generatePasswordResetToken(req.user._id);
        res.status(200).json({ message: 'Reset link sent to your email', token: resetToken });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function resetPassword(req, res) {
    res.setHeader('Content-Type', 'application/json');
    if (!req.body) return res.status(400).json({ message: 'No data provided' });
    if (!Object.keys(req.body).every(key => ['token', 'newPassword'].includes(key))) return res.status(400).json({ message: 'Invalid fields' });
    if (['token', 'newPassword'].some(field => !req.body[field])) return res.status(400).json({ message: 'Missing required fields' });

    try {
        const { token, newPassword } = req.body;
        await userService.resetPassword(token, newPassword);
        res.status(200).json({ message: 'Password reset successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function checkEmail(req, res) {
    res.setHeader('Content-Type', 'application/json');
    if (!req.body) return res.status(400).json({ message: 'No data provided' });
    if (!req.body.email) return res.status(400).json({ message: 'Email is required' });

    try {
        const users = await userService.getUserByEMail(req.body.email);
        if (users.length === 0) {
            return res.status(404).json({ message: 'Email not found' });
        }
        res.status(200).json({ message: 'Email exists' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

async function requestResetByEmail(req, res) {
    res.setHeader('Content-Type', 'application/json');
    if (!req.body) return res.status(400).json({ message: 'No data provided' });
    if (!req.body.email) return res.status(400).json({ message: 'Email is required' });

    try {
        const users = await userService.getUserByEMail(req.body.email);
        if (users.length === 0) {
            return res.status(404).json({ message: 'Email not found' });
        }

        const user = users[0];
        await userService.generatePasswordResetToken(user._id);
        res.status(200).json({ message: 'Reset link sent to email' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export const UserController = {
    register,
    login,
    logout,
    getProfile,
    getUsers,
    updateProfile,
    updateUserRole,
    deleteUser,
    requestPasswordReset,
    resetPassword,
    checkEmail,
    requestResetByEmail
};