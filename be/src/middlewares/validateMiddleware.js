import ApiError from '../exceptions/ApiError.js';

export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const firstMessage = result.error.issues?.[0]?.message || 'Dữ liệu đầu vào không hợp lệ';
    return next(new ApiError(400, firstMessage));
  }
  if (source === 'query') {
    req.validatedQuery = result.data;
  } else {
    req[source] = result.data;
  }
  return next();
};
