import { ApiError } from '../utils/ApiError.js';
import { sanitizeObject } from '../utils/sanitize.js';

export function validate(schema, target = 'body') {
  return (req, res, next) => {
    const sanitized = sanitizeObject(req[target]);
    const result = schema.safeParse(sanitized);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new ApiError(400, 'Validation failed', details));
    }

    req[target] = result.data;
    return next();
  };
}
