import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiQuery } from '@nestjs/swagger';
import { z } from 'zod';

type OpenApiSchema = NonNullable<Extract<Parameters<typeof ApiBody>[0], { schema?: unknown }>['schema']>;

function toOpenApiSchema(schema: z.ZodType): OpenApiSchema & {
  properties?: Record<string, OpenApiSchema>;
} {
  const { $schema: _, ...jsonSchema } = z.toJSONSchema(schema, {
    io: 'input',
    target: 'openapi-3.0',
    unrepresentable: 'any',
  });
  return jsonSchema as OpenApiSchema;
}

/** Swagger body generated from the same Zod schema that validates the request. */
export function ApiZodBody(schema: z.ZodType) {
  return ApiBody({ schema: toOpenApiSchema(schema) });
}

/** One optional Swagger query param per top-level key of a Zod object schema. */
export function ApiZodQuery(schema: z.ZodObject) {
  const properties = toOpenApiSchema(schema).properties ?? {};
  return applyDecorators(
    ...Object.entries(properties).map(([name, property]) =>
      ApiQuery({ name, required: false, schema: property }),
    ),
  );
}
