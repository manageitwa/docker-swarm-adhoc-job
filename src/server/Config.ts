import fs from 'fs';
import process from 'process';
import type ConfigData from '../interfaces/ConfigData.js';
import {
  objectDelete,
  objectGet,
  objectHas,
  objectSet,
} from '../utils/object.js';

export default class Config {
  static #instance: Config | undefined = undefined;

  data: ConfigData;

  defaults: ConfigData = {
    express: {
      port: 3000,
      prefix: '',
    },
    docker: {
      socketPath: '/var/run/docker.sock',
    },
    workflow: {
      labels: 'self-hosted',
      payloadHandler: 'github',
    },
    service: {},
    log: {
      level: 'info',
    },
  };

  envMap = {
    PORT: 'express.port',
    PREFIX: 'express.prefix',
    SECRET: 'express.secret',
    DOCKER_SOCKET: 'docker.socketPath',
    DOCKER_PROTOCOL: 'docker.protocol',
    DOCKER_HOST: 'docker.host',
    DOCKER_PORT: 'docker.port',
    DOCKER_CA: 'docker.ca',
    DOCKER_CERT: 'docker.cert',
    DOCKER_KEY: 'docker.key',
    LOG_LEVEL: 'log.level',
    SERVICE_NAME: 'service.name',
    SERVICE_CONFIG: 'service.config',
    SERVICE_MAX_REPLICAS: 'service.maxReplicas',
    WORKFLOW_LABELS: 'workflow.labels',
    WORKFLOW_PAYLOAD_HANDLER: 'workflow.payloadHandler',
  };

  constructor(data?: Partial<ConfigData>) {
    this.data = {
      express: {
        ...this.defaults.express,
        ...(data?.express ?? {}),
      },
      docker: data?.docker ?? this.defaults.docker,
      workflow: {
        ...this.defaults.workflow,
        ...(data?.workflow ?? {}),
      },
      service: data?.service ?? this.defaults.service,
      log: {
        ...this.defaults.log,
        ...(data?.log ?? {}),
      },
    };

    // Populate from environment variables if necessary - environment variables
    // take precedence.
    Object.entries(this.envMap).forEach(([envVar, configKey]) => {
      if (
        ['DOCKER_CA', 'DOCKER_CERT', 'DOCKER_KEY'].includes(envVar) === false
        && process.env[`${envVar}_FILE`] !== undefined
      ) {
        const path = process.env[`${envVar}_FILE`] as string;

        if (!fs.existsSync(path) || !fs.lstatSync(path).isFile()) {
          return;
        }

        const secret = fs.readFileSync(path).toString().trim();
        this.set(configKey, secret);
        return;
      }

      if (envVar === 'WORKFLOW_LABELS') {
        // Comma-separate the labels if necessary
        if (process.env[envVar] !== undefined) {
          const labels = (process.env[envVar] as string)
            .split(',')
            .map((l) => l.trim())
            .filter((l) => l !== '');

          this.set(configKey, labels);
        }
        return;
      }

      if (process.env[envVar] !== undefined) {
        this.set(configKey, process.env[envVar]);
      }
    });

    this.configureDocker();
  }

  static instance(data?: Partial<ConfigData>) {
    if (!Config.#instance) {
      Config.#instance = new Config(data);
    }

    return Config.#instance;
  }

  static forgetInstance() {
    Config.#instance = undefined;
  }

  get(key?: string) {
    if (!key) {
      return this.data;
    }

    return objectGet(this.data, key);
  }

  set(key: string, value: any) {
    if (key === 'docker.port' || key === 'express.port') {
      value = Number(value);
    }

    objectSet(this.data, key, value);
  }

  has(key: string) {
    return objectHas(this.data, key);
  }

  validate() {
    if (!this.has('docker')) {
      throw new Error('No Docker configuration found');
    }

    if (!this.has('service.name') || !this.has('service.config')) {
      throw new Error('You must specify a service name and config');
    }

    if (
      !this.has('express.port')
      || /^[1-9][0-9]*$/.test(this.get('express.port') as string) === false
      || Number(this.get('express.port')) < 1024
    ) {
      throw new Error('You must specify a valid port for the Express server');
    }

    if (
      this.has('express.prefix')
      && this.get('express.prefix') !== ''
      && /^\/(?!.*\/\/)([a-zA-Z0-9_\-\/]+)$/.test(
        this.get('express.prefix') as string,
      ) === false
    ) {
      throw new Error(
        'The Express server prefix must only contain letters, numbers, hyphens, forward-slashes and underscores.',
      );
    }
  }

  private configureDocker() {
    // If a socket path is specified in the config, and is either forced
    // by the DOCKER_SOCKET env var or no host/port is specified, use the
    // socket.
    if (
      process.env['DOCKER_SOCKET']
      || (this.has('docker.socketPath')
        && !process.env['DOCKER_HOST']
        && !process.env['DOCKER_PORT'])
    ) {
      this.set('docker', { socketPath: this.get('docker.socketPath') });
      return;
    } else {
      objectDelete(this.data, 'docker.socketPath');
    }

    if (!this.has('docker.host') || !this.has('docker.port')) {
      throw new Error(
        `You must specify a socket or a host address and port to connect to
        Docker`,
      );
    }
  }
}
