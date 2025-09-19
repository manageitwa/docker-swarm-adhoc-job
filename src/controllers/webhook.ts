import { Request, Response, NextFunction } from 'express';
import { Logger } from 'log4js';
import Config from '../classes/Config.js';
import { Webhooks } from '@octokit/webhooks';

export default function webhook(logger?: Logger) {
  const config = Config.instance();

  return (request: Request, response: Response, next: NextFunction) => {
    // Check that we have some necessary GitHub headers
    if (
      !request.header('X-Github-Event')
      || !request.header('X-Github-Delivery')
      || (config.has('express.secret')
        && !request.header('X-Hub-Signature-256'))
    ) {
      logger?.info(
        'Received a webhook event but missing necessary GitHub headers',
      );
      response.status(400).json({
        success: false,
        message: 'Missing necessary GitHub headers',
      });
      return;
    }

    logger?.info(
      'Received GitHub delivery '
        + request.header('X-Github-Delivery')
        + ' for event '
        + request.header('X-Github-Event'),
    );

    // Validate the secret if we have one set
    if (
      config.has('express.secret')
      && request.header('X-Hub-Signature-256') !== undefined
    ) {
      const webhook = new Webhooks({
        secret: config.get('express.secret') as string,
      });

      if (
        !webhook.verify(
          JSON.stringify(request.body),
          request.header('X-Hub-Signature-256') as string,
        )
      ) {
        logger?.warn('Unable to verify payload');
        response.status(401).json({
          success: false,
          message: 'Unauthorized payload',
        });
        return;
      }

      logger?.debug('Verified payload');
    }

    // Respond to ping quickly - we have no need to action anything else there.
    if (request.header('X-Github-Event') === 'ping') {
      response.status(200).json({
        success: true,
        message: 'Pong',
      });
      logger?.info('Received and responded ping event from GitHub');
      return;
    }

    // Make sure that the event is for a queued job and that the labels
    // requested match the runner labels we're tracking.
    if (
      request.header('X-Github-Event') !== 'workflow_job'
      || request.body.workflow_job.status !== 'queued'
    ) {
      logger?.debug('Ignoring event as it is not a queued workflow job event');
      response.status(400).json({
        success: false,
        message: 'Not a queued workflow_job event',
      });
      return;
    }

    response.status(418).json({
      success: false,
      message: 'Not ready my dude',
    });
  };
}
