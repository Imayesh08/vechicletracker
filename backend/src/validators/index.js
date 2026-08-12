const { body, param } = require('express-validator');

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginValidation = [
  body('email').isEmail(),
  body('password').notEmpty(),
];

const vehicleValidation = [
  body('make').trim().notEmpty(),
  body('model').trim().notEmpty(),
  body('registration_number').trim().notEmpty(),
  body('current_mileage').optional().isInt({ min: 0 }),
];

const serviceValidation = [
  body('service_date').isISO8601().toDate(),
  body('mileage_at_service').isInt({ min: 0 }),
  body('description').trim().notEmpty(),
  body('cost').optional().isFloat({ min: 0 }),
  body('next_service_due_date').optional().isISO8601(),
  body('next_service_due_mileage').optional().isInt({ min: 0 }),
];

const repairValidation = [
  body('repair_date').isISO8601().toDate(),
  body('issue_description').trim().notEmpty(),
  body('cost').optional().isFloat({ min: 0 }),
];

const insuranceValidation = [
  body('provider').trim().notEmpty(),
  body('policy_number').trim().notEmpty(),
  body('start_date').isISO8601(),
  body('expiry_date').isISO8601().custom((value, { req }) => {
    if (req.body.start_date && new Date(value) <= new Date(req.body.start_date)) {
      throw new Error('Expiry date must be after start date');
    }
    return true;
  }),
  body('premium_amount').optional().isFloat({ min: 0 }),
];

const pucValidation = [
  body('certificate_number').trim().notEmpty(),
  body('issue_date').isISO8601(),
  body('expiry_date').isISO8601().custom((value, { req }) => {
    if (req.body.issue_date && new Date(value) <= new Date(req.body.issue_date)) {
      throw new Error('Expiry date must be after issue date');
    }
    return true;
  }),
];

const vehicleIdParam = [param('id').isInt()];

module.exports = {
  registerValidation,
  loginValidation,
  vehicleValidation,
  serviceValidation,
  repairValidation,
  insuranceValidation,
  pucValidation,
  vehicleIdParam,
};
