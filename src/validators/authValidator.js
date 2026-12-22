const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateRegister = (body) => {
    const { username, email, password } = body || {};

    if (!username || !email || !password) {
        return 'Username, email, and password are required';
    }
    if (typeof username !== 'string' || username.trim().length < 3) {
        return 'Username must be at least 3 characters';
    }
    if (!emailRegex.test(email)) {
        return 'Invalid email format';
    }
    if (typeof password !== 'string' || password.length < 6) {
        return 'Password must be at least 6 characters';
    }
    return null;
};

const validateLogin = (body) => {
    const { email, password } = body || {};
    if (!email || !password) {
        return 'Email and password are required';
    }
    return null;
};

module.exports = { validateRegister, validateLogin };