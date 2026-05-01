import desktopMessages from 'openblock-l10n/locales/desktop-msgs';
import editorMessages from 'openblock-l10n/locales/editor-msgs';

import esDesktop from './es-desktop';
import esEditor from './es-editor';

const supportedLocales = {
    en: {name: 'Español', direction: 'ltr'},
    ru: {name: 'Русский', direction: 'ltr'}
};

const desktopLocales = {
    ...desktopMessages,
    en: {
        ...desktopMessages.en,
        ...esDesktop
    }
};

const editorLocales = {
    ...editorMessages,
    en: {
        ...editorMessages.en,
        ...esEditor
    }
};

export {
    desktopLocales,
    editorLocales,
    supportedLocales
};
