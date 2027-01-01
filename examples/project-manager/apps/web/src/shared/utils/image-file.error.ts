import type { ImageFileProblem } from './image-file.types';

export class ImageFileError extends Error {
  readonly problem: ImageFileProblem;

  constructor(problem: ImageFileProblem) {
    super(`The image file cannot be uploaded: ${problem}`);
    this.name = 'ImageFileError';
    this.problem = problem;
  }
}
