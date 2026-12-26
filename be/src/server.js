import 'dotenv/config';
import http from 'http';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import 'colors';

import Logger from './utils/logging.js';
import connectDB from './configs/db.js';
import router from './routers/index.js';
import { redirectShortLink } from './controllers/linkController.js';
import { seedData } from './configs/seeData.js';
import { swaggerDocs } from './configs/swagger.js';
import { errorHandle } from './middlewares/errorMiddleware.js';
import { initSocket } from './configs/socket.js';

const app = express();

// Tin tưởng Nginx reverse proxy trên VPS để đọc đúng IP thật & cookie Secure
app.set('trust proxy', 1);

app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Middleware bắt log HTTP request có màu
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const logMsg = `${ip}: ${req.method.toUpperCase()} ${req.originalUrl} --> ${statusCode} (${duration}ms)`;

    if (statusCode <= 304) {
      Logger.info(logMsg.green);
    } else {
      Logger.error(logMsg.red);
    }
  });
  next();
});

await connectDB();
await seedData();
swaggerDocs(app);

app.get('/r/:code', redirectShortLink);
app.use('/api', router);
app.use(errorHandle);

const server = http.createServer(app);
initSocket(server);

const port = process.env.PORT || 4000;
server.listen(port, () => {
  console.log(`Server & Socket running with port ${port}`.green);
});
