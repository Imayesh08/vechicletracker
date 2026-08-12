const express = require('express');
const authController = require('../controllers/authController');
const { registerValidation, loginValidation } = require('../validators');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.post('/register', registerValidation, asyncHandler(authController.register));
router.post('/login', loginValidation, asyncHandler(authController.login));
router.get('/me', require('../middleware/auth'), asyncHandler(authController.me));

module.exports = router;
