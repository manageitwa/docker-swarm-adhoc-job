import { Request, Response } from 'express';
import { Logger } from 'log4js';
import Config from '../server/Config.js';

/**
 * Payload handler.
 *
 * A payload handler is a middleware applied to the request-response process
 * that verifies that a given request is a valid payload.
 *
 * It can either return a Promise with a modified response if - for example -
 * you wish to provide a specific response as to why a payload is not valid, or
 * alternatively, it can return a boolean true/false to indicate whether the
 * payload is valid.
 *
 * It is also provided the server configuration and, optionally, a logger.
 */
export type PayloadHandler = (
  request: Request,
  response: Response,
  config: Config,
  logger?: Logger,
) => Promise<Response | boolean>;
