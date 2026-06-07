import ScratchBlocks from 'openblock-blocks';
import blocksEs from '../../node_modules/openblock-l10n/editor/blocks/es.json';

const motionColours = {
    primary: '#145C3A',
    secondary: '#114F32',
    tertiary: '#0D4329'
};

const operatorColours = {
    primary: '#3B82F6',
    secondary: '#2F6FD5',
    tertiary: '#2559AD'
};

ScratchBlocks.ScratchMsgs.locales.en = {
    ...ScratchBlocks.ScratchMsgs.locales.en,
    ...blocksEs
};

ScratchBlocks.ScratchMsgs.locales.es = {
    ...ScratchBlocks.ScratchMsgs.locales.en
};

const humanizeBlocklyFallbackKey = key => key
    .replace(/_CATEGORY$/i, '')
    .replace(/_/g, ' ')
    .trim();

const originalReplaceMessageReferences = ScratchBlocks.utils.replaceMessageReferences;
ScratchBlocks.utils.replaceMessageReferences = function (message) {
    const resolved = originalReplaceMessageReferences.call(this, message);
    if (typeof resolved !== 'string') {
        return resolved;
    }
    return resolved.replace(/%\{BKY_([A-Z0-9_]+)\}/g, (_, key) => {
        if (!(key in ScratchBlocks.Msg)) {
            ScratchBlocks.Msg[key] = humanizeBlocklyFallbackKey(key);
        }
        return ScratchBlocks.Msg[key];
    });
};

const originalScratchTranslate = ScratchBlocks.ScratchMsgs.translate;
ScratchBlocks.ScratchMsgs.translate = function (msgId, defaultMsg, useLocale) {
    const translated = originalScratchTranslate.call(this, msgId, defaultMsg, useLocale);
    if (translated !== defaultMsg || typeof defaultMsg !== 'string') {
        return ScratchBlocks.utils.replaceMessageReferences(translated);
    }
    return ScratchBlocks.utils.replaceMessageReferences(defaultMsg);
};

const originalComputeOutputPadding = ScratchBlocks.BlockSvg.prototype.computeOutputPadding_;
ScratchBlocks.BlockSvg.prototype.computeOutputPadding_ = function (inputRows) {
    if (!Array.isArray(inputRows) || inputRows.length === 0 || !inputRows[0]) {
        return;
    }
    try {
        return originalComputeOutputPadding.call(this, inputRows);
    } catch (error) {
        // Prevent one malformed extension block from breaking the entire toolbox.
        // The block may still render imperfectly, but the workspace remains usable.
        console.warn('STBlock: skipped invalid Blockly output padding render', error, this.type);
        return;
    }
};

const originalRender = ScratchBlocks.BlockSvg.prototype.render;
ScratchBlocks.BlockSvg.prototype.render = function (...args) {
    const result = originalRender.apply(this, args);
    try {
        if (this.getSvgRoot) {
            const root = this.getSvgRoot();
        }
    } catch (error) {
        console.warn('STBlock: extension render debug failed', error);
    }
    return result;
};

const extractFallbackLabelFromJson = json => {
    if (!json) return '';
    const parts = [];
    Object.keys(json)
        .filter(key => key.indexOf('message') === 0)
        .sort()
        .forEach(key => {
            const value = json[key];
            if (typeof value !== 'string') return;
            const cleaned = value
                .replace(/%\d+/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();
            if (cleaned) parts.push(cleaned);
        });
    return parts.join(' ').trim();
};

const hasVisibleFieldText = block => {
    if (!block || !Array.isArray(block.inputList)) return false;
    return block.inputList.some(input => (input.fieldRow || []).some(field => {
        try {
            return typeof field.getText === 'function' && String(field.getText() || '').trim();
        } catch (e) {
            return false;
        }
    }));
};

const originalDefineBlocksWithJsonArray = ScratchBlocks.defineBlocksWithJsonArray;
ScratchBlocks.defineBlocksWithJsonArray = function (jsonArray) {
    if (!Array.isArray(jsonArray)) {
        return originalDefineBlocksWithJsonArray.call(this, jsonArray);
    }

    const patchedJsonArray = jsonArray.map(json => {
        if (!json || !json.type) return json;

        const fallbackLabel = extractFallbackLabelFromJson(json);
        const originalInitFactory = ScratchBlocks.jsonInitFactory_(json);

        ScratchBlocks.Blocks[json.type] = {
            init: function () {
                originalInitFactory.call(this);

                const visibleText = hasVisibleFieldText(this);

                if (!visibleText && fallbackLabel && !this.getInput('__STB_EXT_FALLBACK__')) {
                    const fallbackInput = this.appendDummyInput('__STB_EXT_FALLBACK__');
                    fallbackInput.appendField(fallbackLabel);
                }
            }
        };

        return null;
    }).filter(Boolean);

    if (patchedJsonArray.length > 0) {
        return originalDefineBlocksWithJsonArray.call(this, patchedJsonArray);
    }
    return undefined;
};

const originalCreateDom = ScratchBlocks.Toolbox.Category.prototype.createDom;
ScratchBlocks.Toolbox.Category.prototype.createDom = function (...args) {
    const element = originalCreateDom.apply(this, args);

    if (this.bubble_) {
        if (this.id_ === 'motion') {
            this.bubble_.style.backgroundColor = motionColours.primary;
            this.bubble_.style.borderColor = motionColours.secondary;
        }

        if (this.id_ === 'operators') {
            this.bubble_.style.backgroundColor = operatorColours.primary;
            this.bubble_.style.borderColor = operatorColours.secondary;
        }
    }

    return element;
};

ScratchBlocks.Colours.overrideColours({
    motion: motionColours,
    operators: operatorColours
});

const gyroAdvanceWarningText = [
    'Para que el avance con giroscopio sea efectivo,',
    'STBoard debe estar en posicion horizontal.'
].join('\n');
const gyroAdvanceWarningAutoHideMs = 4200;
const gyroAdvanceWarningStyleId = 'stb-gyro-warning-style';
const gyroAdvanceToastId = 'stb-gyro-warning-toast';

const ensureGyroAdvanceWarningStyles = () => {
    if (typeof document === 'undefined' || document.getElementById(gyroAdvanceWarningStyleId)) {
        return;
    }
    const style = document.createElement('style');
    style.id = gyroAdvanceWarningStyleId;
    style.textContent = `
        .stb-gyro-warning-toast {
            position: fixed;
            left: 50%;
            top: 96px;
            transform: translate(-50%, -18px);
            min-width: 360px;
            max-width: min(520px, calc(100vw - 32px));
            padding: 16px 18px;
            border-radius: 14px;
            background: rgba(19, 23, 30, 0.96);
            color: #fff;
            font: 600 14px/1.5 sans-serif;
            box-shadow: 0 18px 44px rgba(0, 0, 0, 0.28);
            border: 1px solid rgba(255, 255, 255, 0.08);
            opacity: 0;
            pointer-events: none;
            z-index: 99999;
            transition: opacity 180ms ease, transform 220ms ease;
            text-align: center;
        }

        .stb-gyro-warning-toast.is-visible {
            opacity: 1;
            transform: translate(-50%, 0);
        }

        .stb-gyro-warning-toast__title {
            display: block;
            margin-bottom: 4px;
            color: #ffd45b;
            font-weight: 700;
            letter-spacing: 0.01em;
        }

        .stb-gyro-warning-toast__body {
            display: block;
            white-space: pre-line;
        }
    `;
    document.head.appendChild(style);
};

const isGyroAdvanceBlock = block => {
    if (!block || block.isInFlyout) return false;
    if (typeof block.type === 'string' && block.type.indexOf('definirModoAvance') !== -1) {
        return true;
    }
    if (!block.getField || !block.getField('MODE')) return false;
    const text = typeof block.toString === 'function' ? block.toString() : '';
    return /usar avance con giroscopio/i.test(text);
};

const ensureGyroAdvanceToast = () => {
    if (typeof document === 'undefined') return null;
    let toast = document.getElementById(gyroAdvanceToastId);
    if (toast) return toast;

    toast = document.createElement('div');
    toast.id = gyroAdvanceToastId;
    toast.className = 'stb-gyro-warning-toast';
    toast.innerHTML = `
        <span class="stb-gyro-warning-toast__title">Importante</span>
        <span class="stb-gyro-warning-toast__body">${gyroAdvanceWarningText}</span>
    `;
    document.body.appendChild(toast);
    return toast;
};

const showGyroAdvanceToast = () => {
    const toast = ensureGyroAdvanceToast();
    if (!toast) return;

    window.clearTimeout(toast.__stbGyroHideTimer);
    toast.classList.add('is-visible');
    toast.__stbGyroHideTimer = window.setTimeout(() => {
        toast.classList.remove('is-visible');
    }, gyroAdvanceWarningAutoHideMs);
};

const clearLegacyGyroWarning = block => {
    if (!block) return;
    if (typeof block.setWarningText === 'function') {
        block.setWarningText(null);
    }
};

const autoShowGyroAdvanceWarning = block => {
    if (!block) return;
    clearLegacyGyroWarning(block);
    showGyroAdvanceToast();
};

const applyGyroAdvanceWarning = (block, autoShow = false) => {
    if (!isGyroAdvanceBlock(block)) return;
    clearLegacyGyroWarning(block);
    if (autoShow) {
        autoShowGyroAdvanceWarning(block);
    }
};

const installGyroAdvanceWarningHook = () => {
    ensureGyroAdvanceWarningStyles();
    const workspace = ScratchBlocks.getMainWorkspace && ScratchBlocks.getMainWorkspace();
    if (!workspace || workspace.__stbGyroAdvanceWarningHookInstalled) {
        return Boolean(workspace);
    }

    workspace.__stbGyroAdvanceWarningHookInstalled = true;
    workspace.addChangeListener(event => {
        if (!event) return;
        const getBlock = blockId => (
            blockId && workspace.getBlockById ? workspace.getBlockById(blockId) : null
        );

        if (event.type === ScratchBlocks.Events.CREATE && Array.isArray(event.ids)) {
            event.ids.forEach(blockId => {
                const block = getBlock(blockId);
                if (block) applyGyroAdvanceWarning(block, true);
            });
            return;
        }

        if (event.type === ScratchBlocks.Events.CHANGE || event.type === ScratchBlocks.Events.MOVE) {
            const block = getBlock(event.blockId);
            if (block) applyGyroAdvanceWarning(block, false);
            return;
        }

        if (event.type === ScratchBlocks.Events.UI && event.element === 'selected' && event.newValue) {
            const block = getBlock(event.newValue);
            if (block) applyGyroAdvanceWarning(block, true);
        }
    });

    if (workspace.getAllBlocks) {
        workspace.getAllBlocks(false).forEach(block => applyGyroAdvanceWarning(block, false));
    }
    return true;
};

if (!installGyroAdvanceWarningHook()) {
    const hookInterval = window.setInterval(() => {
        if (installGyroAdvanceWarningHook()) {
            window.clearInterval(hookInterval);
        }
    }, 500);
}
