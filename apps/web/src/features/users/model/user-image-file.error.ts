import type { UserImageFileProblem } from './users.types';

export class UserImageFileError extends Error {
  readonly problem: UserImageFileProblem;

  constructor(problem: UserImageFileProblem) {
    super(`The file cannot be a profile image: ${problem}`);
    this.name = 'UserImageFileError';
    this.problem = problem;
  }
}
