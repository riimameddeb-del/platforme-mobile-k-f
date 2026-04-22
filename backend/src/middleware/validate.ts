import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({ body: req.body, query: req.query, params: req.params });
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const fields: Record<string, string[]> = {};
        err.errors.forEach((e) => {
          const field = e.path.slice(1).join('.') || 'unknown';
          if (!fields[field]) fields[field] = [];
          fields[field].push(e.message);
        });
        const appErr: any = new Error('Validation failed');
        appErr.statusCode = 422;
        appErr.code = 'VALIDATION_ERROR';
        appErr.fields = fields;
        return next(appErr);
      }
      next(err);
    }
  };
}
