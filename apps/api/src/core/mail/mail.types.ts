export type AuthActionMailInput = {
  to: string;
  name: string;
  url: string;
  locale?: string;
};

export type AuthActionTemplateKey = 'verifyEmail' | 'resetPassword';
