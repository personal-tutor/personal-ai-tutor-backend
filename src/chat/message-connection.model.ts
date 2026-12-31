import { createConnectionType } from '../common/pagination/connection.model.js';
import { Message } from './message.model.js';

export const MessageConnection = createConnectionType(Message);
export type MessageConnection = InstanceType<typeof MessageConnection>;
