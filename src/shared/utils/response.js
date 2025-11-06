/**
 * Standardized API response helpers
 */

export const successResponse = (res, message = 'Success', data = null, statusCode = 200) => {
  const response = {
    success: true,
    message,
    ...(data !== null && { data }),
  };

  return res.status(statusCode).json(response);
};

export const errorResponse = (res, message = 'Internal Server Error', statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message,
    ...(errors !== null && { errors }),
  };

  return res.status(statusCode).json(response);
};

export const paginatedResponse = (
  res,
  message = 'Success',
  data = [],
  pagination = null
) => {
  const response = {
    success: true,
    message,
    data,
    ...(pagination !== null && { pagination }),
  };

  return res.status(200).json(response);
};

// Helper for creating pagination metadata
export const createPagination = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    page: parseInt(page),
    limit: parseInt(limit),
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

// Helper for validation error response
export const validationErrorResponse = (res, errors) => {
  return errorResponse(
    res,
    'Validation failed',
    400,
    errors.map(error => ({
      field: error.path.join('.'),
      message: error.message,
    }))
  );
};

// Helper for unauthorized response
export const unauthorizedResponse = (res, message = 'Unauthorized') => {
  return errorResponse(res, message, 401);
};

// Helper for forbidden response
export const forbiddenResponse = (res, message = 'Forbidden') => {
  return errorResponse(res, message, 403);
};

// Helper for not found response
export const notFoundResponse = (res, message = 'Resource not found') => {
  return errorResponse(res, message, 404);
};

// Helper for conflict response
export const conflictResponse = (res, message = 'Conflict') => {
  return errorResponse(res, message, 409);
};

// Helper for too many requests response
export const tooManyRequestsResponse = (res, message = 'Too many requests') => {
  return errorResponse(res, message, 429);
};

// Helper for server error response
export const serverErrorResponse = (res, message = 'Internal server error') => {
  return errorResponse(res, message, 500);
};