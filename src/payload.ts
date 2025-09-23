import { Request, Response } from 'express';
import { Logger } from 'log4js';
import Config from './server/Config.js';
import githubWorkflow from './payloads/githubWorkflow.js';

async function handler(
  request: Request,
  response: Response,
  config: Config,
  logger?: Logger,
): Promise<Response | boolean> {
  switch (config.get('workflow.payloadHandler')) {
    case 'github':
      return githubWorkflow(request, response, config, logger);
    default:
      return true;
  }
}

export default handler;
