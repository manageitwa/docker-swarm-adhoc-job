import process from 'process';
import Config from './classes/Config.js';
import log4js from 'log4js';
import { app, setLogger } from './app.js';

// Create logger for config
const configLogger = log4js.getLogger('config');
configLogger.level = 'fatal';

// Validate config
const config = Config.instance();

try {
  config.validate();
} catch (e: any) {
  configLogger.fatal(e.message);
  process.exit(1);
}

// Create logger for server
const serverLogger = log4js.getLogger('server');
serverLogger.level = config.get('log.level') as string;
setLogger(serverLogger);

const server = app.listen(config.get('express.port'), () => {
  serverLogger.log(`Server running on port ${config.get('express.port')}`);
});

function exitHandler() {
  serverLogger.log('Begin shutdown');
  server.close(() => {
    serverLogger.log('Stopped server');
  });
}

process.on('SIGINT', exitHandler);
process.on('SIGTERM', exitHandler);
