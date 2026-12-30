# FwFileUpload

A file field in the FwInput / FwSelect family: click the field to choose a file; its name and size show in the field, with a button to remove it. For Bewijslast in FW-870 (Uren opsturen, Corrigeren, Correctieverzoek) and uploads such as a passport. It only chooses files and never uploads: hand the `File` objects to the API yourself. A file already on the server is shown as a link, not in this field.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwFileUpload`, version 1796809536-457d (the old design system's FwFileUpload on this system's field control).

## Use

```vue
<FwFileUpload
    v-model="proof"
    :label="t('hours.proof')"
    :optional-label="t('form.optional')"
    :placeholder="t('files.choose')"
    :remove-label="t('files.remove')"
    :helper-text="t('hours.proofHelp')"
    accept="image/*,.pdf"
    :max-size="10 * 1024 * 1024"
    :locale="locale"
    :error="!!proofError"
    :error-text="proofError"
    @reject="onReject"
/>
```

- `v-model` is always a `File[]`, with at most one file without `multiple`. With `multiple` the field stays the add action and the files are listed under it; the same file is added once.
- `accept` and `maxSize` are checked on every choice. Files that fail are not added and come in `reject` as `{ file, reason: 'type' | 'size' }[]`: show your own message through `error` and `errorText`. Say the limits in `helperText`.
- `placeholder` ("Bestand kiezen") and `removeLabel` ("Verwijder {name}") are required.
- The field is a `<button>` named by the label, the file name and size. A label click focuses it; Enter, Space or a click opens the dialog. Added files are announced in a status region; after a removal focus goes to the next remove button, else the field.
- `focus()` and `openPicker()` through a template ref.

## Differences from the spec

None.
