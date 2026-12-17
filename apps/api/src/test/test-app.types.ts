import type { Type } from '@nestjs/common';
import type { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import type { TestingModuleBuilder } from '@nestjs/testing';

export type TestAppOptions = {
  controllers?: Type[];
  override?: (builder: TestingModuleBuilder) => TestingModuleBuilder;
};

export type TestApp = {
  app: NestNodeApplication;
  adapter: NodeAdapter;
  close: () => Promise<void>;
  // Waits for the emails and other work auth queued after answering.
  settle: () => Promise<void>;
};

export type TestUser = {
  name: string;
  email: string;
  password: string;
};
