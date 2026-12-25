import path from 'path';
import { fileURLToPath } from 'url';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'HoanTienS API',
      version: '1.0.0',
      description: 'Tài liệu API nội bộ cho nền tảng hoàn tiền Shopee HoanTienS',
    },
    servers: [{ url: '/api', description: 'API Base URL' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Dữ liệu đầu vào không hợp lệ' },
          },
        },
      },
    },
  },
  apis: [path.resolve(__dirname, '../routers/*.js').replace(/\\/g, '/')],
};

export const swaggerSpec = swaggerJsdoc(options);

export const swaggerDocs = (app) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};
