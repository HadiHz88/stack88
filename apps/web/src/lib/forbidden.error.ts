export class ForbiddenError extends Error {
  constructor() {
    super('The signed-in user may not open this page');
    this.name = 'ForbiddenError';
  }
}
