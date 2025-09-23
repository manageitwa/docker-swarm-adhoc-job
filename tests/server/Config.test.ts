import Config from '../../src/server/Config';
import { describe, it, expect, afterEach } from 'vitest';
import process from 'process';

describe('Config', () => {
  afterEach(() => {
    Config.forgetInstance();
  });

  it('should have a default config', () => {
    const config = Config.instance();
    expect(config.get()).toEqual({
      express: {
        port: 3000,
        prefix: '',
      },
      docker: {
        socketPath: '/var/run/docker.sock',
      },
      service: {},
      workflow: {
        labels: 'self-hosted',
        payloadHandler: 'github',
      },
      log: {
        level: 'info',
      },
    });

    expect(config.has('docker.host')).toBe(false);
    expect(config.has('docker.port')).toBe(false);
    expect(config.has('docker.socketPath')).toBe(true);
  });

  it('can be configured by direct data entry', () => {
    const config = Config.instance({
      express: {
        port: 4000,
      },
      docker: {
        host: 'my.docker.host',
        port: 2376,
      },
      log: {
        level: 'debug',
      },
    });

    expect(config.get()).toEqual({
      express: {
        port: 4000,
        prefix: '',
      },
      docker: {
        host: 'my.docker.host',
        port: 2376,
      },
      service: {},
      workflow: {
        labels: 'self-hosted',
        payloadHandler: 'github',
      },
      log: {
        level: 'debug',
      },
    });

    expect(config.has('docker.host')).toBe(true);
    expect(config.has('docker.port')).toBe(true);
    expect(config.has('docker.socketPath')).toBe(false);
  });

  it('can be configured by environment variables, which take precedence', () => {
    const currentEnv = { ...process.env };

    process.env.PORT = '5000';
    process.env.DOCKER_HOST = 'env.docker.host';
    process.env.DOCKER_PORT = '2375';
    process.env.LOG_LEVEL = 'debug';

    const config = Config.instance({
      express: {
        port: 4000,
        prefix: 'test',
      },
      docker: {
        host: 'my.docker.host',
        port: 2376,
      },
    });

    expect(config.get()).toEqual({
      express: {
        port: 5000,
        prefix: 'test',
      },
      docker: {
        host: 'env.docker.host',
        port: 2375,
      },
      service: {},
      workflow: {
        labels: 'self-hosted',
        payloadHandler: 'github',
      },
      log: {
        level: 'debug',
      },
    });

    process.env = currentEnv;
  });

  it('can be configured by secret environment variables', () => {
    const currentEnv = { ...process.env };

    process.env.PORT = '5000';
    process.env.DOCKER_HOST_FILE = __dirname + '/../fixtures/docker_host';
    process.env.DOCKER_PORT = '2375';

    const config = Config.instance();

    expect(config.get()).toEqual({
      express: {
        port: 5000,
        prefix: '',
      },
      docker: {
        host: 'secret.docker.host',
        port: 2375,
      },
      service: {},
      workflow: {
        labels: 'self-hosted',
        payloadHandler: 'github',
      },
      log: {
        level: 'info',
      },
    });

    process.env = currentEnv;
  });

  it('can get and set a single configuration value', () => {
    const currentEnv = { ...process.env };

    process.env.PORT = '5000';
    process.env.DOCKER_HOST = 'env.docker.host';
    process.env.DOCKER_PORT = '2375';

    const config = Config.instance();

    expect(config.get('express.port')).toEqual(5000);
    expect(config.get('docker.host')).toEqual('env.docker.host');
    expect(config.get('log.level')).toEqual('info');

    config.set('express.port', 6000);
    expect(config.get('express.port')).toEqual(6000);

    process.env = currentEnv;
  });

  it("won't validate config by default because service definition is missing", () => {
    expect(() => {
      const config = Config.instance();
      config.validate();
    }).toThrow();
  });
});
