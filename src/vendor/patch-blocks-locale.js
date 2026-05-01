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
