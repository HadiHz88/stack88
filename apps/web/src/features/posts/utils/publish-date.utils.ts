const DATE_TIME_INPUT_LENGTH = 'YYYY-MM-DDTHH:mm'.length;

export function localTimeZone(): string {
  return new Intl.DateTimeFormat().resolvedOptions().timeZone;
}

// A `datetime-local` input holds the reader's wall clock, with no offset.
export function toDateTimeInput(date: Date): string {
  const wallClock = new Date(date);
  wallClock.setMinutes(date.getMinutes() - date.getTimezoneOffset());

  return wallClock.toISOString().slice(0, DATE_TIME_INPUT_LENGTH);
}

export function fromDateTimeInput(value: string): string {
  return new Date(value).toISOString();
}

export function formatPublishDate(value: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeStyle: 'short' }).format(
    new Date(value),
  );
}
