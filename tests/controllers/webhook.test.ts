import { afterEach, describe, expect, it } from 'vitest';
import { getMockReq, getMockRes } from 'vitest-mock-express';
import webhook from '../../src/controllers/webhook';

const { res: response, mockClear } = getMockRes();

describe('Webhook controller', () => {
  afterEach(() => {
    mockClear();
  });

  it('will accept a valid webhook payload', async () => {
    const payloadHandler = async () => true;

    const webhookAction = webhook(undefined, payloadHandler);
    await webhookAction(getMockReq(), response);

    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({
      success: true,
      message: 'Accepted',
    });
  });

  it('will decline an invalid webhook payload', async () => {
    const payloadHandler = async () => false;

    const webhookAction = webhook(undefined, payloadHandler);
    await webhookAction(getMockReq(), response);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      message: 'Payload handler rejected the request',
    });
  });
});
