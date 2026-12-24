import { useState } from 'react';

import { CheckboxField } from '@stack88/ui';

const FILES = ['Contract.pdf', 'Invoice.pdf', 'Photo.png'];

export function CheckboxGroupExample() {
  const [selected, setSelected] = useState(['Invoice.pdf']);

  return (
    <div className="flex flex-col items-start gap-3">
      <CheckboxField
        checked={selected.length === FILES.length}
        indeterminate={selected.length > 0 && selected.length < FILES.length}
        label="All files"
        onCheckedChange={(checked) => setSelected(checked ? FILES : [])}
      />
      {FILES.map((file) => (
        <CheckboxField
          checked={selected.includes(file)}
          className="ps-6"
          key={file}
          label={file}
          onCheckedChange={(checked) =>
            setSelected((current) =>
              checked ? [...current, file] : current.filter((name) => name !== file),
            )
          }
        />
      ))}
    </div>
  );
}
