import { Request, Response } from 'express';
import { Logger } from 'log4js';

export default function health(logger?: Logger) {
  return (request: Request, response: Response) => {
    response.status(200).send('OK');
    logger?.debug('Received and responded to health check');
  };
}
