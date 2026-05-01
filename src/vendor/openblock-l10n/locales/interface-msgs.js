import base from '../../../../node_modules/openblock-l10n/locales/interface-msgs.js';
import interfaceEs from '../../../../node_modules/openblock-l10n/editor/interface/es.json';
import esEditor from '../../../l10n/es-editor.js';

export default {
    ...base,
    en: {
        ...base.en,
        ...interfaceEs,
        ...esEditor
    }
};
