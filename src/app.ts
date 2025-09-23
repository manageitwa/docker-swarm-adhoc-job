import express from 'express';
import health from './controllers/health.js';
import webhook from './controllers/webhook.js';
import Config from './server/Config.js';
import { Logger } from 'log4js';
import errorHandler from './middlewares/errorHandler.js';
import payloadHandler from './payload.js';
import Manager from './service/Manager.js';

const app = express();
const config = Config.instance();
let logger: Logger | undefined = undefined;

// Create Docker service manager
const serviceManager = new Manager(config);

// Determine webhook URL
const webhookPrefix = (config.get('express.prefix') as string).replace(
  /(^\/|\/$)/g,
  '',
);
const webhookUrl =
  webhookPrefix === '' ? '/webhook' : `/${webhookPrefix}/webhook`;

// Create Express routes and middlewares
app.use(express.json());
app.get('/health', health(logger));
app.post(webhookUrl, webhook(logger, payloadHandler, serviceManager));
app.use(errorHandler(logger));

function setLogger(newLogger: Logger) {
  logger = newLogger;
}

export { app, setLogger };
