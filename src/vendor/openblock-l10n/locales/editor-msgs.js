import base from '../../../../node_modules/openblock-l10n/locales/editor-msgs.js';
import blocksEs from '../../../../node_modules/openblock-l10n/editor/blocks/es.json';
import interfaceEs from '../../../../node_modules/openblock-l10n/editor/interface/es.json';
import extensionsEs from '../../../../node_modules/openblock-l10n/editor/extensions/es.json';
import paintEs from '../../../../node_modules/openblock-l10n/editor/paint-editor/es.json';
import esEditor from '../../../l10n/es-editor.js';

export default {
    ...base,
    en: {
        ...base.en,
        ...blocksEs,
        ...interfaceEs,
        ...extensionsEs,
        ...paintEs,
        ...esEditor
    },
    es: {
        ...base.en,
        ...blocksEs,
        ...interfaceEs,
        ...extensionsEs,
        ...paintEs,
        ...esEditor
    }
};
