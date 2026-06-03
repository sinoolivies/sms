const express = require('express');
const { registerUser, loginUser, forgotPassword } = require('../controllers/authController');
const { registerValidator, loginValidator, forgotPasswordValidator } = require('../middleware/validators');
const router = express.Router();

router.post('/register', registerValidator, registerUser);
router.post('/login', loginValidator, loginUser);
router.post('/forgot-password', forgotPasswordValidator, forgotPassword);

module.exports = router;
