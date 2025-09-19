import { afterEach, describe, expect, it } from 'vitest';
import { getMockReq, getMockRes } from 'vitest-mock-express';
import health from '../../src/controllers/health';

const { res: response, mockClear } = getMockRes();

describe('Health controller', () => {
  afterEach(() => {
    mockClear();
  });

  it('can provide a health check', async () => {
    const healthAction = health();
    healthAction(getMockReq(), response);

    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.send).toHaveBeenCalledWith('OK');
  });
});
