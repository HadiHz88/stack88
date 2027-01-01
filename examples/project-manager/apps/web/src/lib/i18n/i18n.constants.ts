import type { Locale } from '@project-manager/i18n';
import arAuth from '@project-manager/i18n/locales/ar/auth.json';
import arCommon from '@project-manager/i18n/locales/ar/common.json';
import arProjects from '@project-manager/i18n/locales/ar/projects.json';
import arTasks from '@project-manager/i18n/locales/ar/tasks.json';
import arUsers from '@project-manager/i18n/locales/ar/users.json';
import enAuth from '@project-manager/i18n/locales/en/auth.json';
import enCommon from '@project-manager/i18n/locales/en/common.json';
import enProjects from '@project-manager/i18n/locales/en/projects.json';
import enTasks from '@project-manager/i18n/locales/en/tasks.json';
import enUsers from '@project-manager/i18n/locales/en/users.json';
import frAuth from '@project-manager/i18n/locales/fr/auth.json';
import frCommon from '@project-manager/i18n/locales/fr/common.json';
import frProjects from '@project-manager/i18n/locales/fr/projects.json';
import frTasks from '@project-manager/i18n/locales/fr/tasks.json';
import frUsers from '@project-manager/i18n/locales/fr/users.json';

export const LOCALE_STORAGE_KEY = 'project-manager:locale';
export const I18N_DEFAULT_NS = 'common' as const;
export const I18N_NAMESPACES = ['common', 'auth', 'users', 'projects', 'tasks'] as const;
export const I18N_INTERPOLATION_PREFIX = '{';
export const I18N_INTERPOLATION_SUFFIX = '}';

export const I18N_RESOURCES = {
  en: { common: enCommon, auth: enAuth, users: enUsers, projects: enProjects, tasks: enTasks },
  fr: { common: frCommon, auth: frAuth, users: frUsers, projects: frProjects, tasks: frTasks },
  ar: { common: arCommon, auth: arAuth, users: arUsers, projects: arProjects, tasks: arTasks },
} as const satisfies Record<Locale, Record<(typeof I18N_NAMESPACES)[number], object>>;
