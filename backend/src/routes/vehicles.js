const express = require('express');
const vehicleController = require('../controllers/vehicleController');
const serviceController = require('../controllers/serviceController');
const repairController = require('../controllers/repairController');
const complianceController = require('../controllers/complianceController');
const reportController = require('../controllers/reportController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  vehicleValidation,
  serviceValidation,
  repairValidation,
  insuranceValidation,
  pucValidation,
  vehicleIdParam,
} = require('../validators');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.use(auth);

// Vehicles
router.get('/', asyncHandler(vehicleController.list));
router.get('/:id', vehicleIdParam, asyncHandler(vehicleController.getOne));
router.post('/', vehicleValidation, asyncHandler(vehicleController.create));
router.put('/:id', [...vehicleIdParam, ...vehicleValidation], asyncHandler(vehicleController.update));
router.delete('/:id', vehicleIdParam, asyncHandler(vehicleController.remove));

// Service records
router.get('/:id/service-records', vehicleIdParam, asyncHandler(serviceController.list));
router.post('/:id/service-records', [...vehicleIdParam, ...serviceValidation], asyncHandler(serviceController.create));
router.put('/:id/service-records/:recordId', [...vehicleIdParam, ...serviceValidation], asyncHandler(serviceController.update));
router.delete('/:id/service-records/:recordId', vehicleIdParam, asyncHandler(serviceController.remove));

// Repair records
router.get('/:id/repair-records', vehicleIdParam, asyncHandler(repairController.list));
router.post('/:id/repair-records', [...vehicleIdParam, ...repairValidation], asyncHandler(repairController.create));
router.put('/:id/repair-records/:recordId', [...vehicleIdParam, ...repairValidation], asyncHandler(repairController.update));
router.delete('/:id/repair-records/:recordId', vehicleIdParam, asyncHandler(repairController.remove));

// Insurance & PUC
router.get('/:id/insurance', vehicleIdParam, asyncHandler(complianceController.getInsurance));
router.put('/:id/insurance', vehicleIdParam, upload.single('document'), insuranceValidation, asyncHandler(complianceController.upsertInsurance));
router.get('/:id/puc', vehicleIdParam, asyncHandler(complianceController.getPuc));
router.put('/:id/puc', vehicleIdParam, upload.single('document'), pucValidation, asyncHandler(complianceController.upsertPuc));

// Reports & Reminders
router.get('/:id/expenses', vehicleIdParam, asyncHandler(reportController.getExpenses));
router.get('/:id/reminders', vehicleIdParam, asyncHandler(reportController.getReminders));

module.exports = router;
