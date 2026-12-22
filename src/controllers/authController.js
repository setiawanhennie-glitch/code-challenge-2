const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const { validateRegister, validateLogin } = require('../validators/authValidator');

const register = async (req, res, next) => {
    try {
        const validationError = validateRegister(req.body);
        if (validationError) {
            return res.status(400).json({ error: validationError });
        }

        const { username, email, password } = req.body;

        const existing = await userModel.findByEmail(email);
        if (existing) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await userModel.create({ username, email, passwordHash });

        res.status(201).json({ message: 'User registered successfully', user });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const validationError = validateLogin(req.body);
        if (validationError) {
            return res.status(400).json({ error: validationError });
        }

        const { email, password } = req.body;

        const user = await userModel.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const isValid = await bcrypt.compare(password, user.password_hash);
        if (!isValid) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );

        res.json({ message: 'Login successful', token });
    } catch (error) {
        next(error);
    }
};

module.exports = { register, login };