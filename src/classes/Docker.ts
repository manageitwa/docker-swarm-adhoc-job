import Dockerode from 'dockerode';
import type ConfigData from '../interfaces/ConfigData.js';

export default class Docker {
  instance: Dockerode;
  version?: string;

  constructor(config: ConfigData['docker']) {
    try {
      this.instance = new Dockerode(config);
      this.instance.version().then((data) => {
        this.version = data.Version;
      });
    } catch {
      throw new Error('Could not communicate with Docker instance');
    }
  }
}
