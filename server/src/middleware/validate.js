const { body, param, query, validationResult } = require('express-validator');
const { STATUSES } = require('../models/Application');

const handleValidation = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  return res.status(400).json({ message: 'Validation failed', errors });
};

const bodyRules = (isUpdate) => {
  const required = (chain, label) =>
    isUpdate
      ? chain.optional().trim().notEmpty().withMessage(`${label} cannot be empty`)
      : chain.trim().notEmpty().withMessage(`${label} is required`);
  return [
    required(body('company'), 'Company').isLength({ max: 100 }).withMessage('Company must be 100 characters or fewer'),
    required(body('role'), 'Role').isLength({ max: 100 }).withMessage('Role must be 100 characters or fewer'),
    body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
    body('priority').optional({ values: 'falsy' }).isIn(['Low', 'Medium', 'High']).withMessage('Priority must be Low, Medium, or High'),
    body('jobUrl').optional({ values: 'falsy' }).isURL({ require_protocol: true }).withMessage('Job URL must start with http:// or https://'),
    body('appliedDate').optional({ values: 'falsy' }).isISO8601().withMessage('Applied date must be a valid date'),
    body('followUpDate').optional({ values: 'falsy' }).isISO8601().withMessage('Follow-up date must be a valid date'),
    body('notes').optional().isLength({ max: 1000 }).withMessage('Notes must be 1000 characters or fewer'),
    handleValidation,
  ];
};

exports.validateCreate = bodyRules(false);
exports.validateUpdate = [param('id').isMongoId().withMessage('Invalid id'), ...bodyRules(true)];
exports.validateId = [param('id').isMongoId().withMessage('Invalid id'), handleValidation];
exports.validateListQuery = [
  query('status').optional({ values: 'falsy' }).isIn(STATUSES).withMessage('Unknown status filter'),
  handleValidation,
];
