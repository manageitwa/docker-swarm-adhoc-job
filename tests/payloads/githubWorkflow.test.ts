import { afterEach, describe, expect, it, vitest } from 'vitest';
import { getMockReq, getMockRes } from 'vitest-mock-express';
import githubWorkflow from '../../src/payloads/githubWorkflow.ts';
import Config from '../../src/server/Config.ts';

const { res: response, mockClear } = getMockRes();

describe('Github Workflow payload handler', () => {
  afterEach(() => {
    Config.forgetInstance();
    mockClear();
  });

  it('requires the X-Github-Event and X-Github-Delivery headers', async () => {
    const config = Config.instance();

    const request = getMockReq();
    request.header = vitest.fn().mockImplementation((name: string) => {
      if (name === 'X-Github-Event') {
        return undefined;
      }
      if (name === 'X-Github-Delivery') {
        return undefined;
      }
      return undefined;
    });

    let handlerResponse = await githubWorkflow(request, response, config);

    expect(handlerResponse.status).toHaveBeenCalledWith(400);
    expect(handlerResponse.json).toHaveBeenCalledWith({
      success: false,
      message: 'Missing necessary GitHub headers',
    });
  });

  it('will respond correctly to a ping', async () => {
    const config = Config.instance();

    const request = getMockReq();
    request.header = vitest.fn().mockImplementation((name: string) => {
      if (name === 'X-Github-Event') {
        return 'ping';
      }
      if (name === 'X-Github-Delivery') {
        return 'Test delivery';
      }
      return undefined;
    });

    let handlerResponse = await githubWorkflow(request, response, config);

    expect(handlerResponse.status).toHaveBeenCalledWith(200);
    expect(handlerResponse.json).toHaveBeenCalledWith({
      success: true,
      message: 'Pong',
    });
  });

  it('will reject an event that is not "workflow_job"', async () => {
    const config = Config.instance();

    const request = getMockReq();
    request.header = vitest.fn().mockImplementation((name: string) => {
      if (name === 'X-Github-Event') {
        return 'push';
      }
      if (name === 'X-Github-Delivery') {
        return 'Test delivery';
      }
      return undefined;
    });

    let handlerResponse = await githubWorkflow(request, response, config);

    expect(handlerResponse.status).toHaveBeenCalledWith(400);
    expect(handlerResponse.json).toHaveBeenCalledWith({
      success: false,
      message: 'Not a queued workflow_job event',
    });
  });

  it('will reject an event that is not a QUEUED "workflow_job"', async () => {
    const config = Config.instance();

    const request = getMockReq({
      body: {
        workflow_job: {
          status: 'running',
        },
      },
    });
    request.header = vitest.fn().mockImplementation((name: string) => {
      if (name === 'X-Github-Event') {
        return 'workflow_job';
      }
      if (name === 'X-Github-Delivery') {
        return 'Test delivery';
      }
      return undefined;
    });

    let handlerResponse = await githubWorkflow(request, response, config);

    expect(handlerResponse.status).toHaveBeenCalledWith(400);
    expect(handlerResponse.json).toHaveBeenCalledWith({
      success: false,
      message: 'Not a queued workflow_job event',
    });
  });
});
