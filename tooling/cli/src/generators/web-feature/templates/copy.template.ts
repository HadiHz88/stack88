import type { DomainNames } from '../../../naming/naming.types.js';
import { capitalize } from '../../../naming/naming.utils.js';

function englishCopy({ domain, entity }: DomainNames) {
  return {
    title: capitalize(domain.words),
    subtitle: 'Everything you have added, in one place.',
    new: `New ${entity.words}`,
    searchPlaceholder: 'Search by name…',
    loadError: `Your ${domain.words} could not be loaded.`,
    none: `You have no ${domain.words} yet.`,
    empty: `No ${domain.words} match your search.`,
    createdOn: 'Created on {date}',
    columns: { name: 'Name', created: 'Created' },
    form: {
      subtitle: 'Give it a name to get started.',
      name: 'Name',
      nameRequired: 'Enter a name.',
      submit: 'Save',
      submitting: 'Saving…',
      created: `${capitalize(entity.words)} created.`,
      updated: 'Changes saved.',
    },
    remove: {
      label: 'Delete',
      title: 'Delete “{name}”?',
      body: 'This cannot be undone.',
      confirm: `Delete ${entity.words}`,
      success: `${capitalize(entity.words)} deleted.`,
    },
  };
}

type FeatureCopy = ReturnType<typeof englishCopy>;

// Only English can name the records, from the command's own words. French and Arabic are worded
// without the noun, whose gender and plural the generator cannot know; the title is left to translate.
const FRENCH_COPY: Omit<FeatureCopy, 'title'> = {
  subtitle: 'Retrouvez ici tout ce que vous avez ajouté.',
  new: 'Ajouter',
  searchPlaceholder: 'Rechercher par nom…',
  loadError: 'Impossible de charger la liste.',
  none: "Il n'y a encore rien ici.",
  empty: 'Aucun résultat pour cette recherche.',
  createdOn: 'Date de création : {date}',
  columns: { name: 'Nom', created: 'Création' },
  form: {
    subtitle: 'Choisissez un nom pour commencer.',
    name: 'Nom',
    nameRequired: 'Saisissez un nom.',
    submit: 'Enregistrer',
    submitting: 'Enregistrement…',
    created: 'Ajout enregistré.',
    updated: 'Modifications enregistrées.',
  },
  remove: {
    label: 'Supprimer',
    title: 'Supprimer « {name} » ?',
    body: 'Cette action est irréversible.',
    confirm: 'Supprimer',
    success: 'Suppression effectuée.',
  },
};

const ARABIC_COPY: Omit<FeatureCopy, 'title'> = {
  subtitle: 'كل ما أضفته في مكان واحد.',
  new: 'إضافة',
  searchPlaceholder: 'ابحث بالاسم…',
  loadError: 'تعذّر تحميل القائمة.',
  none: 'لا يوجد شيء هنا بعد.',
  empty: 'لا توجد نتائج تطابق بحثك.',
  createdOn: 'تاريخ الإنشاء: {date}',
  columns: { name: 'الاسم', created: 'تاريخ الإنشاء' },
  form: {
    subtitle: 'اختر اسمًا للبدء.',
    name: 'الاسم',
    nameRequired: 'أدخل الاسم.',
    submit: 'حفظ',
    submitting: 'جارٍ الحفظ…',
    created: 'تمت الإضافة.',
    updated: 'تم حفظ التغييرات.',
  },
  remove: {
    label: 'حذف',
    title: 'حذف «{name}»؟',
    body: 'لا يمكن التراجع عن هذا الإجراء.',
    confirm: 'حذف',
    success: 'تم الحذف.',
  },
};

const TRANSLATED_COPY: Readonly<Record<string, Omit<FeatureCopy, 'title'>>> = {
  fr: FRENCH_COPY,
  ar: ARABIC_COPY,
};

export function featureCopy(names: DomainNames, locale: string): FeatureCopy {
  const english = englishCopy(names);

  return { ...english, ...TRANSLATED_COPY[locale] };
}
