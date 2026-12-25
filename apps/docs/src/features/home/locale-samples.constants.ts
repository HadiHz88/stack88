import type { LocaleSample } from '~/features/home/home.types';

/*
 * Shown as written in every locale: the point is seeing the three side by side. The labels and the
 * sign-up form use the wording of the catalogs in packages/i18n/locales.
 */
export const LOCALE_SAMPLES = [
  {
    locale: 'en',
    nav: { posts: 'Posts', categories: 'Categories', settings: 'Settings' },
    action: 'New post',
    posts: [
      {
        title: 'Notes from the first release',
        author: 'Lina Haddad',
        date: '2026-12-18',
        status: 'published',
      },
      {
        title: 'What we changed in search',
        author: 'Claire Martin',
        date: '2026-12-11',
        status: 'scheduled',
      },
      {
        title: 'A quieter notifications page',
        author: 'Omar Nasser',
        date: '2026-12-03',
        status: 'draft',
      },
    ],
    status: { published: 'Published', scheduled: 'Scheduled', draft: 'Draft' },
    signUp: {
      title: 'Create an account',
      password: 'Password',
      error: 'Use at least 8 characters.',
      submit: 'Create account',
    },
    plurals: [
      { form: 'one', text: '1 post' },
      { form: 'other', text: '3 posts' },
    ],
  },
  {
    locale: 'fr',
    nav: { posts: 'Articles', categories: 'Catégories', settings: 'Paramètres' },
    action: 'Nouvel article',
    posts: [
      {
        title: 'Retour sur la première version',
        author: 'Lina Haddad',
        date: '2026-12-18',
        status: 'published',
      },
      {
        title: 'Ce qui change dans la recherche',
        author: 'Claire Martin',
        date: '2026-12-11',
        status: 'scheduled',
      },
      {
        title: 'Des notifications plus discrètes',
        author: 'Omar Nasser',
        date: '2026-12-03',
        status: 'draft',
      },
    ],
    status: { published: 'Publié', scheduled: 'Programmé', draft: 'Brouillon' },
    signUp: {
      title: 'Créer un compte',
      password: 'Mot de passe',
      error: 'Utilisez au moins 8 caractères.',
      submit: 'Créer le compte',
    },
    plurals: [
      { form: 'one', text: '1 article' },
      { form: 'other', text: '3 articles' },
    ],
  },
  {
    locale: 'ar',
    nav: { posts: 'المقالات', categories: 'التصنيفات', settings: 'الإعدادات' },
    action: 'مقال جديد',
    posts: [
      {
        title: 'ملاحظات حول الإصدار الأول',
        author: 'لينا حداد',
        date: '2026-12-18',
        status: 'published',
      },
      {
        title: 'ما الجديد في البحث',
        author: 'كلير مارتن',
        date: '2026-12-11',
        status: 'scheduled',
      },
      {
        title: 'صفحة إشعارات أكثر هدوءًا',
        author: 'عمر ناصر',
        date: '2026-12-03',
        status: 'draft',
      },
    ],
    status: { published: 'منشور', scheduled: 'مجدول', draft: 'مسودة' },
    signUp: {
      title: 'إنشاء حساب',
      password: 'كلمة المرور',
      error: 'استخدم 8 أحرف على الأقل.',
      submit: 'إنشاء الحساب',
    },
    plurals: [
      { form: 'zero', text: 'لا مقالات' },
      { form: 'one', text: 'مقال واحد' },
      { form: 'two', text: 'مقالان' },
      { form: 'few', text: '3 مقالات' },
      { form: 'many', text: '11 مقالًا' },
      { form: 'other', text: '100 مقال' },
    ],
  },
] as const satisfies readonly LocaleSample[];
