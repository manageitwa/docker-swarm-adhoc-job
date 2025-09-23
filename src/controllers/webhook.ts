import { Request, Response } from 'express';
import { Logger } from 'log4js';
import Config from '../server/Config.js';
import { PayloadHandler } from '../interfaces/PayloadHandler.js';
import log4js from 'log4js';
import Manager from '../service/Manager.js';

export default function webhook(
  logger?: Logger,
  payloadHandler?: PayloadHandler,
  manager?: Manager,
) {
  const config = Config.instance();

  return async (request: Request, response: Response) => {
    let payloadResponse = response;
    const payloadLogger = log4js.getLogger('payload');
    payloadLogger.level = config.get('log.level') as string;

    // Allow for a payload handler to verify the request
    if (payloadHandler) {
      try {
        const handlerResponse = await payloadHandler(
          request,
          payloadResponse,
          config,
          payloadLogger,
        );

        if (typeof handlerResponse === 'boolean') {
          if (handlerResponse === false) {
            payloadResponse = response;
            if (logger) {
              logger.error('Payload handler rejected the request');
            }
            return payloadResponse.status(400).json({
              success: false,
              message: 'Payload handler rejected the request',
            });
          }
        } else {
          payloadResponse = handlerResponse;
        }
      } catch (e: any) {
        if (logger) {
          logger.error('Error in payload handler:', e.message);
        }
        return response.status(500).json({
          success: false,
          message: e.message || 'Error encountered in payload handler',
        });
      }
    }

    if (manager?.create() ?? true) {
      payloadResponse.status(200).json({
        success: true,
        message: 'Accepted',
      });
    } else {
      payloadResponse.status(503).json({
        success: false,
        message: 'Manager unable to create a new service',
      });
    }
  };
}
