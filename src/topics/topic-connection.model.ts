import { createConnectionType } from '../common/pagination/connection.model.js';
import { Topic } from './topic.model.js';

export const TopicConnection = createConnectionType(Topic);
export type TopicConnection = InstanceType<typeof TopicConnection>;
