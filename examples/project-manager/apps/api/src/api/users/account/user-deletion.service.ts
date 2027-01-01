import type { IncomingHttpHeaders } from 'node:http';
import { Injectable } from '@nestjs/common';

import type { DeleteAccount } from '@project-manager/schemas';

import { MailService } from '../../../core/mail/mail.service.js';
import type { UserRecord } from '../../../database/database.types.js';
import { UserImagesService } from '../images/user-images.service.js';
import { UsersService } from '../users.service.js';
import { UserIdentityService } from './user-identity.service.js';

@Injectable()
export class UserDeletionService {
  constructor(
    private readonly users: UsersService,
    private readonly userImages: UserImagesService,
    private readonly identity: UserIdentityService,
    private readonly mail: MailService,
  ) {}

  async delete(
    userId: string,
    { proof }: DeleteAccount,
    headers: IncomingHttpHeaders,
  ): Promise<UserRecord> {
    const user = await this.identity.confirm(userId, proof, headers);

    await this.users.delete(userId);
    await this.userImages.deleteFile(user);
    await this.mail.sendAccountNotice({
      to: user.email,
      notice: 'accountDeleted',
      locale: headers['accept-language'],
    });

    return user;
  }
}
