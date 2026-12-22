const userModel = require('../models/userModel');

const getUserById = async (req, res, next) => {
    try {
        const user = await userModel.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({ user });
    } catch (error) {
        next(error);
    }
};

module.exports = { getUserById };