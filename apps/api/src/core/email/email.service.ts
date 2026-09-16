import type { EmailMessage } from './email.types.js';

export abstract class EmailService {
  abstract send(message: EmailMessage): Promise<void>;
}
