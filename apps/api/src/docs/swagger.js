const swaggerJsdoc = require('swagger-jsdoc');
const env = require('../config/env.config');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'COMBAT API',
      version: '1.0.0',
      description: 'API Sistem Absensi Keluar & Kembali Satuan TNI',
    },
    servers: [
      { url: `${env.APP_URL}/api/v1`, description: 'Development server' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/modules/**/*.routes.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
