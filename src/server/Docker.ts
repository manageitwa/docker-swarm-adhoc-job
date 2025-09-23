import Dockerode from 'dockerode';
import type ConfigData from '../interfaces/ConfigData.js';

export default class Docker {
  static #instance: Docker | undefined = undefined;

  docker: Dockerode;
  version?: string;

  constructor(config: ConfigData['docker']) {
    try {
      this.docker = new Dockerode(config);
      this.docker.version().then((data) => {
        this.version = data.Version;
      });
    } catch {
      throw new Error('Could not communicate with Docker instance');
    }
  }

  static instance(config: ConfigData['docker']) {
    if (!Docker.#instance) {
      Docker.#instance = new Docker(config);
    }

    return Docker.#instance;
  }

  static forgetInstance() {
    Docker.#instance = undefined;
  }

  async isManagerNode(): Promise<boolean> {
    const info = await this.docker.info();
    return info;
  }
}
