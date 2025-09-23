import process from 'process';
import log4js from 'log4js';
import Config from './server/Config.js';

if (!process.send) {
  throw new Error('This script is intended to be run as a child process');
}

const logger = log4js.getLogger('service');
const config = Config.instance();
logger.level = config.get('log.level') as string;

const send = process.send;

send({
  status: 'starting',
});

setTimeout(() => {
  send({
    status: 'stopping',
  });
}, 30000);
