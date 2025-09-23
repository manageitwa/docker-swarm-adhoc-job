import ServiceProcess from './ServiceProcess.js';
import Config from '../server/Config.js';
import { objectGet, objectHas } from '../utils/object.js';
import { ComposeSpecification } from '../interfaces/Compose.js';
import Docker from '../server/Docker.js';

export default class Manager {
  services: Map<number, ServiceProcess> = new Map();
  maxReplicas: number = 0;
  serviceName: string;
  serviceConfig: ComposeSpecification;
  allowedServies: string[] = [];

  constructor(config: Config, docker: Docker) {
    if (!config.has('service.config')) {
      throw new Error('Service config is required');
    }

    try {
      this.serviceConfig = JSON.parse(
        config.get('service.config') as string,
      ) as Record<string, unknown>;
    } catch (e: any) {
      throw new Error(`Service config is not valid JSON: ${e.message}`);
    }

    if (!config.has('service.name')) {
      // Try to determine name from the service config
      if (!this.serviceConfig.name) {
        throw new Error('Service name is required');
      }
      this.serviceName = this.serviceConfig.name;
    } else {
      this.serviceName = config.get('service.name') as string;
    }

    this.maxReplicas = Math.floor(Number(config.get('service.maxReplicas')));

    if (this.maxReplicas < 0) {
      this.maxReplicas = 0;
    }

    this.#processServiceConfig();
  }

  async create() {
    if (this.services.size >= this.maxReplicas) {
      throw new Error('Maximum number of replicas reached');
    }

    // if (this.)

    // if (this.services.size > )
  }

  #processServiceConfig() {
    // Ensure we have a valid service config and determine some attributes
    // about this config.
    if (!this.serviceConfig.services) {
      throw new Error('Service config must contain a services section');
    }

    Object.entries(this.serviceConfig.services).forEach(
      ([serviceName, config]) => {
        if (config.deploy?.mode === 'replicated-job') {
          this.allowedServies.push(serviceName);
        }
      },
    );

    if (this.allowedServies.length === 0) {
      throw new Error(
        'Service config must contain at least one service with deploy.mode set to replicated-job',
      );
    }
  }
}
