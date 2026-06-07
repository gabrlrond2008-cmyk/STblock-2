import bindAll from 'lodash.bindall';
import debounce from 'lodash.debounce';
import defaultsDeep from 'lodash.defaultsdeep';
import makeToolboxXML from '../lib/make-toolbox-xml';
import PropTypes from 'prop-types';
import React from 'react';
import ReactDOM from 'react-dom';
import VMScratchBlocks from '../lib/blocks';
import VM from 'openblock-vm';
import MessageBoxType from '../lib/message-box.js';

import log from '../lib/log.js';
import Prompt from './prompt.jsx';
import BlocksComponent from '../components/blocks/blocks.jsx';
import StrictFlyout from '../components/blocks/StrictFlyout.jsx';
import ExtensionLibrary from './extension-library.jsx';
import DeviceLibrary from './device-library.jsx';
import extensionData from '../lib/libraries/extensions/index.jsx';
import CustomProcedures from './custom-procedures.jsx';
import errorBoundaryHOC from '../lib/error-boundary-hoc.jsx';
import {BLOCKS_DEFAULT_SCALE, STAGE_DISPLAY_SIZES} from '../lib/layout-constants';
import DropAreaHOC from '../lib/drop-area-hoc.jsx';
import DragConstants from '../lib/drag-constants';
import defineDynamicBlock from '../lib/define-dynamic-block';
import {getGeneratorNameFromDeviceType} from '../lib/code-generator';
import BLOCK_SEARCH_KEYWORDS from '../lib/block-search-keywords';
import BLOCK_SEARCH_DATA from '../lib/block-search-data';

import {connect} from 'react-redux';
import {updateToolbox, setIsUpdating} from '../reducers/toolbox';
import {showAlertWithTimeout} from '../reducers/alerts';
import {activateColorPicker} from '../reducers/color-picker';
import {closeExtensionLibrary, openSoundRecorder, openConnectionModal, closeDeviceLibrary} from '../reducers/modals';
import {activateCustomProcedures, deactivateCustomProcedures} from '../reducers/custom-procedures';
import {updateMetrics} from '../reducers/workspace-metrics';
import {setCodeEditorValue} from '../reducers/code';
import {setDeviceId, setDeviceName, setDeviceType} from '../reducers/device';
import {setSupportSwitchMode} from '../reducers/program-mode';
import {setBaudrate} from '../reducers/hardware-console';

import {
    activateTab,
    SOUNDS_TAB_INDEX
} from '../reducers/editor-tab';

// Strip block contents from a <category> XML string, keeping only the header attributes.
// Used by Fase 2 lazy loading for non-selected device categories.
const categoryHeaderOnly = xml => {
    const m = xml.match(/^<category\s+([\s\S]*?)>/);
    return m ? `<category ${m[1]}/>` : xml;
};

const addFunctionListener = (object, property, callback) => {

    const oldFn = object[property];
    object[property] = function (...args) {
        const result = oldFn.apply(this, args);
        callback.apply(this, result);
        return result;
    };
};

const DroppableBlocks = DropAreaHOC([
    DragConstants.BACKPACK_CODE
])(BlocksComponent);

class Blocks extends React.Component {
    constructor (props) {
        super(props);
        this.ScratchBlocks = VMScratchBlocks(props.vm);
        bindAll(this, [
            'attachVM',
            'detachVM',
            'getToolboxXML',
            'handleBlocksInfoUpdate',
            'handleCategorySelected',
            'handleConnectionModalStart',
            'handleDeviceExtensionAdded',
            'handleDeviceExtensionRemoved',
            'handleDeviceSelected',
            'handleDrop',
            'handleScratchExtensionAdded',
            'handleScratchExtensionRemoved',
            'handleSearchChange',
            'handleSearchClear',
            'handleStatusButtonUpdate',
            'handleOpenSoundRecorder',
            'handlePromptStart',
            'handlePromptCallback',
            'handlePromptClose',
            'handleToolboxUploadFinish',
            'handleCustomProceduresClose',
            'onCodeNeedUpdate',
            'onScriptGlowOn',
            'onScriptGlowOff',
            'onBlockGlowOn',
            'onBlockGlowOff',
            'onProgramModeUpdate',
            'onTargetsUpdate',
            'onVisualReport',
            'onActivateColorPicker',
            'onWorkspaceUpdate',
            'onWorkspaceMetricsChange',
            'setBlocks',
            'setLocale',
            'workspaceToCode'
        ]);
        this.ScratchBlocks.prompt = this.handlePromptStart;
        this.ScratchBlocks.statusButtonCallback = this.handleConnectionModalStart;
        this.ScratchBlocks.recordSoundCallback = this.handleOpenSoundRecorder;
        this.ScratchBlocks.alert = message => {
            this.props.onShowMessageBox(MessageBoxType.alert, message);
        };

        // Register empty generators for all blocks that lack one,
        // preventing "Missing generator function" crashes during compilation
        const ensureGenerators = generator => {
            if (!generator) return;
            for (const blockType in this.ScratchBlocks.Blocks) {
                if (typeof generator[blockType] !== 'function') {
                    generator[blockType] = function () { return ''; };
                }
            }
        };
        const generators = ['Arduino', 'Python', 'JavaScript', 'MicroPython'];
        for (const name of generators) {
            ensureGenerators(this.ScratchBlocks[name]);
        }

        this.state = {
            prompt: null,
            isFlyoutHidden: false,
            searchQuery: ''
        };
        this._overlayRef = React.createRef();
        this.onTargetsUpdate = debounce(this.onTargetsUpdate, 100);
        this.onWorkspaceMetricsChange = debounce(this.onWorkspaceMetricsChange, 150);
        this.toolboxUpdateQueue = [];
        this._cachedToolboxXML = null;
        this._lastCacheKey = null;
        this._toolboxCacheVersion = 0;
        this._lastToolboxCacheVersion = -1;

        // Fase 2: store device category infos for toolbox XML filtering (show one category at a time)
        this._lazyCategoryInfos = {};
        this._selectedCategoryId = null;

        // Fase C: parsed XML DOM cache (unused after fix C46 — pass strings to updateToolbox)
        this._parsedXmlCache = {};

        // Search debounce + cache
        this._debouncedSearch = debounce(this._filterToolboxForSearch, 200);
        this._lastSearchQuery = '';
        this._lastAppliedSearchQuery = '';
        this._parsedToolboxDoc = null;
        this._parsedToolboxXML = null;
    }
    componentDidMount () {
        this.ScratchBlocks.FieldColourSlider.activateEyedropper_ = this.onActivateColorPicker;
        this.ScratchBlocks.Procedures.externalProcedureDefCallback = this.props.onActivateCustomProcedures;
        this.ScratchBlocks.ScratchMsgs.setLocale(this.props.locale);

        const workspaceConfig = defaultsDeep({},
            Blocks.defaultOptions,
            this.props.options,
            {rtl: this.props.isRtl, toolbox: this.props.toolboxXML}
        );

        // Set searchBarHeight_ before inject() so the flyout's initial layout_()
        // offsets blocks below the search bar from the very first render,
        // avoiding a re-layout that could throw and trigger ErrorBoundary.
        const FlyoutProto = this.ScratchBlocks.Flyout.prototype;
        const origFlyoutInit = FlyoutProto.init;
        FlyoutProto.init = function(ws) {
            origFlyoutInit.call(this, ws);
            this.searchBarHeight_ = 48;
        };

        this.workspace = this.ScratchBlocks.inject(this.blocks, workspaceConfig);

        FlyoutProto.init = origFlyoutInit;

        // Neutralize updateWorkspaceBlocksDisabledState — it's called by Blockly
        // after every updateToolbox() and disables any workspace block whose type
        // isn't found in the current flyout. This conflicts with strict category
        // mode and search filtering, causing blocks to appear grey/disabled.
        this.workspace.updateWorkspaceBlocksDisabledState = function () {};

        // Disable toolbox delete area (flyout) but enable trashcan delete + glow
        this.ScratchBlocks.VerticalFlyout.prototype.getClientRect = function() {
            return null;
        };
        const Blockly = this.ScratchBlocks;
        const origSetOpen = Blockly.Trashcan.prototype.setOpen_;
        Blockly.Trashcan.prototype.setOpen_ = function(state) {
            if (this.isOpen === state) return;
            if (state) {
                Blockly.utils.addClass(this.svgGroup_, 'blocklyTrashHover');
            } else {
                Blockly.utils.removeClass(this.svgGroup_, 'blocklyTrashHover');
            }
            origSetOpen.call(this, state);
        };
        // Enlarge trashcan hitbox by increasing hotspot margin
        Blockly.Trashcan.prototype.MARGIN_HOTSPOT_ = 20;

        // Intercept defineBlocksWithJsonArray to cache colour info for later refresh
        this._blockColourCache = {};
        const origDefineBlocks = Blockly.defineBlocksWithJsonArray;
        Blockly.defineBlocksWithJsonArray = function(jsonArray) {
            for (var i = 0; i < jsonArray.length; i++) {
                var elem = jsonArray[i];
                if (elem && elem.type) {
                    self._blockColourCache[elem.type] = {
                        colour: elem.colour,
                        colourSecondary: elem.colourSecondary,
                        colourTertiary: elem.colourTertiary
                    };
                }
            }
            return origDefineBlocks.call(this, jsonArray);
        };

        // Register buttons under new callback keys for creating variables,
        // lists, and procedures from extensions.

        const flyout = this.workspace && this.workspace.getFlyout();
        const toolboxWorkspace = flyout && flyout.getWorkspace();

        const varListButtonCallback = type =>
            (() => this.ScratchBlocks.Variables.createVariable(this.workspace, null, type));
        const procButtonCallback = () => {
            this.ScratchBlocks.Procedures.createProcedureDefCallback_(this.workspace);
        };

        if (toolboxWorkspace) {
            toolboxWorkspace.registerButtonCallback('MAKE_A_VARIABLE', varListButtonCallback(''));
            toolboxWorkspace.registerButtonCallback('MAKE_A_LIST', varListButtonCallback('list'));
            toolboxWorkspace.registerButtonCallback('MAKE_A_PROCEDURE', procButtonCallback);
        }

        // Store the xml of the toolbox that is actually rendered.
        // This is used in componentDidUpdate instead of prevProps, because
        // the xml can change while e.g. on the costumes tab.
        this._renderedToolboxXML = this.props.toolboxXML;

        if (flyout) {
            flyout.searchBarHeight_ = 48;
            setTimeout(() => {
                try {
                    if (this._selectedCategoryId) {
                        this._showStrictCategory(this._selectedCategoryId);
                    } else if (this.workspace && this.workspace.toolbox_) {
                        const firstCat = this.workspace.toolbox_.categoryMenu_.categories_[0];
                        if (firstCat) {
                            this._showStrictCategory(firstCat.id_);
                        }
                    }
                } catch (_) {
                    // Ignore
                }
            }, 0);
        }

        // Store the programmode.
        // This is used in componentDidUpdate to control should update toolbox xml.
        this._programMode = this.props.isRealtimeMode;

        // Creat a flag to control insert spaces that have no actual function after a device is added,
        // to forcefully update the blocks in the flyout area. In order to avoid the problem of the
        // rendering of the flyout blocks is not triggered because the contents of the toolbox are
        // exactly the same when the device blocks have the same opcode but different drop - down menus.
        this.deviceFakeToolboxHead = '';

        // we actually never want the workspace to enable "refresh toolbox" - this basically re-renders the
        // entire toolbox every time we reset the workspace.  We call updateToolbox as a part of
        // componentDidUpdate so the toolbox will still correctly be updated
        this.setToolboxRefreshEnabled = this.workspace.setToolboxRefreshEnabled.bind(this.workspace);
        this.workspace.setToolboxRefreshEnabled = () => {
            this.setToolboxRefreshEnabled(false);
        };

        // @todo change this when blockly supports UI events
        addFunctionListener(this.workspace, 'translate', this.onWorkspaceMetricsChange);
        addFunctionListener(this.workspace, 'zoom', this.onWorkspaceMetricsChange);

        // StrictFlyout: Intercept ALL category clicks.
        // For every category change, clear the flyout completely and show ONLY
        // the selected category's blocks. No scroll-bleed, no auto-switching.
        const self = this;

        const applyStrictFlyoutPatch = toolbox => {
            if (!toolbox || toolbox._strictPatched) return;
            toolbox._strictPatched = true;
            // Intercept showAll_() to route through strict single-category display
            const origShowAll = toolbox.showAll_.bind(toolbox);
            toolbox.showAll_ = function () {
                const catId = this.selectedItem_ ? this.selectedItem_.id_ : null;
                if (catId) {
                    self._showStrictCategory(catId);
                } else {
                    origShowAll();
                }
            };

            const origSetSelectedItem = toolbox.setSelectedItem.bind(toolbox);
            toolbox.setSelectedItem = function (item, opt_shouldScroll) {
                if (!item) {
                    origSetSelectedItem.call(this, item, opt_shouldScroll);
                    return;
                }
                const categoryId = item.id_;
                const prevSelectedId = this.selectedItem_ ? this.selectedItem_.id_ : null;
                if (!categoryId || categoryId === prevSelectedId) {
                    origSetSelectedItem.call(this, item, opt_shouldScroll);
                    return;
                }

                // Mark selection in the toolbox model
                if (this.selectedItem_) this.selectedItem_.setSelected(false);
                this.selectedItem_ = item;
                item.setSelected(true);

                // Delegate to React-controlled strict show
                self._showStrictCategory(categoryId);
            };
        };

        this._origUpdateToolbox = this.workspace.updateToolbox.bind(this.workspace);
        this.workspace.updateToolbox = function (newTree) {
            const result = self._origUpdateToolbox.call(this, newTree);
            applyStrictFlyoutPatch(this.toolbox_);
            return result;
        };

        applyStrictFlyoutPatch(this.workspace.toolbox_);

        this.attachVM();
        // Only update blocks/vm locale when visible to avoid sizing issues
        // If locale changes while not visible it will get handled in didUpdate
        if (this.props.isVisible) {
            this.setLocale();
        }

        // Add native DOM event listener to catch clicks before Blockly stops propagation
        if (this.blocks) {
            this._mousedownHandler = e => {
                if (e.target.closest('.blocklyToolboxDiv')) {
                    if (this.state.isFlyoutHidden) {
                        this.setState({isFlyoutHidden: false});
                    }
                }
            };
            this.blocks.addEventListener('mousedown', this._mousedownHandler, true);
        }

    }
    shouldComponentUpdate (nextProps, nextState) {
        return (
            this.state.prompt !== nextState.prompt ||
            this.state.searchQuery !== nextState.searchQuery ||
            this.props.isVisible !== nextProps.isVisible ||
            this._renderedToolboxXML !== nextProps.toolboxXML ||
            this.props.extensionLibraryVisible !== nextProps.extensionLibraryVisible ||
            this.props.customProceduresVisible !== nextProps.customProceduresVisible ||
            this.props.locale !== nextProps.locale ||
            this.props.anyModalVisible !== nextProps.anyModalVisible ||
            this.props.stageSize !== nextProps.stageSize ||
            this.props.isRealtimeMode !== nextProps.isRealtimeMode ||
            this.props.isCodeEditorLocked !== nextProps.isCodeEditorLocked ||
            this.state.isFlyoutHidden !== nextState.isFlyoutHidden
        );
    }
    componentDidUpdate (prevProps) {
        // If any modals are open, call hideChaff to close z-indexed field editors
        if (this.props.anyModalVisible && !prevProps.anyModalVisible) {
            this.ScratchBlocks.hideChaff();
        }

        // If program mode changed, call functio to update the toolbox
        if (this.props.isRealtimeMode !== this._programMode) {
            // Clear possible errors witch print in to code editor.
            this.props.onSetCodeEditorValue('');
            this.onProgramModeUpdate();
        }

        // Only rerender the toolbox when the blocks are visible and the xml is
        // different from the previously rendered toolbox xml.
        // Do not check against prevProps.toolboxXML because that may not have been rendered.
        if (this.props.isVisible && this.props.toolboxXML !== this._renderedToolboxXML) {
            if (this.state.searchQuery) {
                this.setState({searchQuery: ''});
            }
            this.requestToolboxUpdate();
        }

        if (this.props.isCodeEditorLocked && this.props.isCodeEditorLocked !== prevProps.isCodeEditorLocked) {
            this.onCodeNeedUpdate();
        }

        if (this.props.isVisible === prevProps.isVisible) {
            if (this.props.stageSize !== prevProps.stageSize) {
                // force workspace to redraw for the new stage size
                window.dispatchEvent(new Event('resize'));
            }
            return;
        }
        // @todo hack to resize blockly manually in case resize happened while hidden
        // @todo hack to reload the workspace due to gui bug #413
        if (this.props.isVisible) { // Scripts tab
            this.workspace.setVisible(true);
            if (prevProps.locale !== this.props.locale || this.props.locale !== this.props.vm.getLocale()) {
                // call setLocale if the locale has changed, or changed while the blocks were hidden.
                // vm.getLocale() will be out of sync if locale was changed while not visible
                this.setLocale();
            } else {
                this.props.vm.refreshWorkspace();
                this.requestToolboxUpdate();
            }

            window.dispatchEvent(new Event('resize'));
        } else {
            // Cancel any in-progress drag before hiding to prevent blocks getting stuck
            if (this.workspace) {
                this.workspace.cancelCurrentGesture();
            }
            this.workspace.setVisible(false);
        }
    }
    componentWillUnmount () {
        if (this._mousedownHandler && this.blocks) {
            this.blocks.removeEventListener('mousedown', this._mousedownHandler, true);
        }
        if (this.workspace && this._origUpdateToolbox) {
            this.workspace.updateToolbox = this._origUpdateToolbox;
        }
        this.detachVM();
        if (this.workspace) {
            this.workspace.cancelCurrentGesture();
            this.workspace.dispose();
        }
        clearTimeout(this.toolboxUpdateTimeout);
        clearTimeout(this.getXMLAndUpdateToolboxTimeout);
    }
    requestToolboxUpdate () {
        clearTimeout(this.toolboxUpdateTimeout);
        this.toolboxUpdateTimeout = setTimeout(() => {
            this.updateToolbox();
        }, 0);
    }
    setLocale (refreshWorkspace = true) {
        this.ScratchBlocks.ScratchMsgs.setLocale(this.props.locale);
        // Clone messages to prevent format-message from mutating the Redux store
        this.props.vm.setLocale(this.props.locale, {...this.props.messages})
            .then(() => {
                this.workspace.getFlyout().setRecyclingEnabled(false);
                if (refreshWorkspace) {
                    this.props.vm.refreshWorkspace();
                }
                this.requestToolboxUpdate();
                this.withToolboxUpdates(() => {
                    this.workspace.getFlyout().setRecyclingEnabled(true);
                });
            });
    }
    onProgramModeUpdate () {
        if (this.props.isRealtimeMode) {
            this.ScratchBlocks.ProgramMode.setProgramMode(this.ScratchBlocks.ProgramMode.REALTIME);
        } else {
            this.ScratchBlocks.ProgramMode.setProgramMode(this.ScratchBlocks.ProgramMode.UPLOAD);
        }
        this._programMode = this.props.isRealtimeMode;
        const toolboxXML = this.getToolboxXML();
        if (toolboxXML) {
            this.props.updateToolboxState(toolboxXML);
        }
    }
    updateToolbox () {
        this.toolboxUpdateTimeout = false;

        this.props.onToolboxWillUpdate();

        const categoryId = this.workspace.toolbox_.getSelectedCategoryId();

        if (this._lazyCategoryInfos[categoryId]) {
            this._selectedCategoryId = categoryId;
        }

        const offset = this.workspace.toolbox_.getCategoryScrollOffset();
        this.workspace.updateToolbox(this.props.toolboxXML);
        this._renderedToolboxXML = this.props.toolboxXML;

        // In order to catch any changes that mutate the toolbox during "normal runtime"
        // (variable changes/etc), re-enable toolbox refresh.
        // Using the setter function will rerender the entire toolbox which we just rendered.
        this.workspace.toolboxRefreshEnabled_ = true;

        const currentCategoryPos = this.workspace.toolbox_.getCategoryPositionById(categoryId);
        const currentCategoryLen = this.workspace.toolbox_.getCategoryLengthById(categoryId);
        if (offset < currentCategoryLen) {
            this.workspace.toolbox_.setFlyoutScrollPos(currentCategoryPos + offset);
        } else {
            this.workspace.toolbox_.setFlyoutScrollPos(currentCategoryPos);
        }

        const queue = this.toolboxUpdateQueue;
        this.toolboxUpdateQueue = [];
        queue.forEach(fn => fn());
    }

    _defineCategoryBlocks (categoryInfo) {
        const defineBlocks = blockInfoArray => {
            if (blockInfoArray && blockInfoArray.length > 0) {
                const staticBlocksJson = [];
                const dynamicBlocksInfo = [];
                blockInfoArray.forEach(blockInfo => {
                    if (blockInfo.info && blockInfo.info.isDynamic) {
                        dynamicBlocksInfo.push(blockInfo);
                    } else if (blockInfo.json) {
                        staticBlocksJson.push(blockInfo.json);
                    }
                });
                if (staticBlocksJson.length > 0) {
                    this.ScratchBlocks.defineBlocksWithJsonArray(staticBlocksJson);
                }
                dynamicBlocksInfo.forEach(blockInfo => {
                    const extendedOpcode = `${categoryInfo.id}_${blockInfo.info.opcode}`;
                    const blockDefinition =
                        defineDynamicBlock(this.ScratchBlocks, categoryInfo, blockInfo, extendedOpcode);
                    this.ScratchBlocks.Blocks[extendedOpcode] = blockDefinition;
                });
            }
        };

        defineBlocks(
            Object.getOwnPropertyNames(categoryInfo.customFieldTypes)
                .map(fieldTypeName => categoryInfo.customFieldTypes[fieldTypeName].scratchBlocksDefinition));
        defineBlocks(categoryInfo.menus);
        defineBlocks(categoryInfo.blocks);
    }

    withToolboxUpdates (fn) {
        // if there is a queued toolbox update, we need to wait
        if (this.toolboxUpdateTimeout) {
            this.toolboxUpdateQueue.push(fn);
        } else {
            fn();
        }
    }

    attachVM () {
        this.workspace.addChangeListener(this.props.vm.blockListener);
        this.flyoutWorkspace = this.workspace
            .getFlyout()
            .getWorkspace();
        this.flyoutWorkspace.addChangeListener(this.props.vm.flyoutBlockListener);
        this.flyoutWorkspace.addChangeListener(this.props.vm.monitorBlockListener);
        this.props.vm.addListener('SCRIPT_GLOW_ON', this.onScriptGlowOn);
        this.props.vm.addListener('SCRIPT_GLOW_OFF', this.onScriptGlowOff);
        this.props.vm.addListener('BLOCK_GLOW_ON', this.onBlockGlowOn);
        this.props.vm.addListener('BLOCK_GLOW_OFF', this.onBlockGlowOff);
        this.props.vm.addListener('VISUAL_REPORT', this.onVisualReport);
        this.props.vm.addListener('workspaceUpdate', this.onWorkspaceUpdate);
        this.props.vm.addListener('targetsUpdate', this.onTargetsUpdate);
        this.props.vm.addListener('SCRATCH_EXTENSION_ADDED', this.handleScratchExtensionAdded);
        this.props.vm.addListener('SCRATCH_EXTENSION_REMOVED', this.handleScratchExtensionRemoved);
        this.props.vm.addListener('DEVICE_EXTENSION_ADDED', this.handleDeviceExtensionAdded);
        this.props.vm.addListener('DEVICE_EXTENSION_REMOVED', this.handleDeviceExtensionRemoved);
        this.props.vm.addListener('BLOCKSINFO_UPDATE', this.handleBlocksInfoUpdate);
        this.props.vm.addListener('PERIPHERAL_CONNECTED', this.handleStatusButtonUpdate);
        this.props.vm.addListener('PERIPHERAL_DISCONNECTED', this.handleStatusButtonUpdate);
        this.props.vm.addListener('CODE_NEED_UPDATE', this.onCodeNeedUpdate);
        this.props.vm.addListener('TOOLBOX_UPLOAD_FINISH', this.handleToolboxUploadFinish);
    }
    detachVM () {
        this.props.vm.removeListener('SCRIPT_GLOW_ON', this.onScriptGlowOn);
        this.props.vm.removeListener('SCRIPT_GLOW_OFF', this.onScriptGlowOff);
        this.props.vm.removeListener('BLOCK_GLOW_ON', this.onBlockGlowOn);
        this.props.vm.removeListener('BLOCK_GLOW_OFF', this.onBlockGlowOff);
        this.props.vm.removeListener('VISUAL_REPORT', this.onVisualReport);
        this.props.vm.removeListener('workspaceUpdate', this.onWorkspaceUpdate);
        this.props.vm.removeListener('targetsUpdate', this.onTargetsUpdate);
        this.props.vm.removeListener('SCRATCH_EXTENSION_ADDED', this.handleScratchExtensionAdded);
        this.props.vm.removeListener('SCRATCH_EXTENSION_REMOVED', this.handleScratchExtensionRemoved);
        this.props.vm.removeListener('DEVICE_EXTENSION_ADDED', this.handleDeviceExtensionAdded);
        this.props.vm.removeListener('DEVICE_EXTENSION_REMOVED', this.handleDeviceExtensionRemoved);
        this.props.vm.removeListener('BLOCKSINFO_UPDATE', this.handleBlocksInfoUpdate);
        this.props.vm.removeListener('PERIPHERAL_CONNECTED', this.handleStatusButtonUpdate);
        this.props.vm.removeListener('PERIPHERAL_DISCONNECTED', this.handleStatusButtonUpdate);
        this.props.vm.removeListener('CODE_NEED_UPDATE', this.onCodeNeedUpdate);
        this.props.vm.removeListener('TOOLBOX_UPLOAD_FINISH', this.handleToolboxUploadFinish);
    }

    updateToolboxBlockValue (id, value) {
        this.withToolboxUpdates(() => {
            const block = this.workspace
                .getFlyout()
                .getWorkspace()
                .getBlockById(id);
            if (block) {
                block.inputList[0].fieldRow[0].setValue(value);
            }
        });
    }

    onTargetsUpdate () {
        if (this.props.vm.editingTarget && this.workspace.getFlyout()) {
            ['glide', 'move', 'set'].forEach(prefix => {
                this.updateToolboxBlockValue(`${prefix}x`, Math.round(this.props.vm.editingTarget.x).toString());
                this.updateToolboxBlockValue(`${prefix}y`, Math.round(this.props.vm.editingTarget.y).toString());
            });
        }
    }
    onWorkspaceMetricsChange () {
        const target = this.props.vm.editingTarget;
        if (target && target.id) {
            this.props.updateMetrics({
                targetID: target.id,
                scrollX: this.workspace.scrollX,
                scrollY: this.workspace.scrollY,
                scale: this.workspace.scale
            });
        }
    }
    onScriptGlowOn (data) {
        this.workspace.glowStack(data.id, true);
    }
    onScriptGlowOff (data) {
        this.workspace.glowStack(data.id, false);
    }
    onBlockGlowOn (data) {
        this.workspace.glowBlock(data.id, true);
    }
    onBlockGlowOff (data) {
        this.workspace.glowBlock(data.id, false);
    }
    onVisualReport (data) {
        this.workspace.reportValue(data.id, data.value);
    }
    onActivateColorPicker (callback) {
        if (this.props.isRealtimeMode) {
            this.props.onActivateColorPicker(callback);
        }
    }
    getToolboxXML () {
        const target = this.props.vm.editingTarget;
        const cacheKey = `${this.props.deviceId || ''}|${this.props.isRealtimeMode}|${this.props.locale}|${target ? target.isStage : ''}|${this._toolboxCacheVersion}`;

        if (this._cachedToolboxXML && cacheKey === this._lastCacheKey) {
            return this._cachedToolboxXML;
        }

        try {
            const {editingTarget: target, runtime} = this.props.vm;
            if (!runtime) return null;

            const stage = runtime.getTargetForStage();
            if (!stage || !target) return null;

            const stageCostumes = stage.getCostumes();
            const targetCostumes = target.getCostumes();
            const targetSounds = target.getSounds();
            const dynamicBlocksXML = this.props.vm.runtime.getBlocksXML(target);

            // Fase 2: strip blocks from non-selected device categories so their blocks aren't loaded
            // until the user clicks them. Only categories stored in _lazyCategoryInfos are affected;
            // loaded device extensions (sensors, etc.) without lazy entry keep their full blocks.
            if (this._selectedCategoryId && dynamicBlocksXML.length > 0) {
                for (let i = 0; i < dynamicBlocksXML.length; i++) {
                    const cat = dynamicBlocksXML[i];
                    if (cat.xml && cat.id !== this._selectedCategoryId &&
                        this._lazyCategoryInfos[cat.id]) {
                        cat.xml = categoryHeaderOnly(cat.xml);
                    }
                }
            }

            const device = this.props.deviceData.find(item => item.deviceId === this.props.deviceId);

            const lastTargetCostume = targetCostumes.length > 0 ? targetCostumes[targetCostumes.length - 1].name : '';
            const lastStageCostume = stageCostumes.length > 0 ? stageCostumes[stageCostumes.length - 1].name : '';
            const xml = makeToolboxXML(false, device, target.isStage, target.id, dynamicBlocksXML,
                this.props.isRealtimeMode,
                lastTargetCostume,
                lastStageCostume,
                targetSounds.length > 0 ? targetSounds[targetSounds.length - 1].name : ''
            );

            this._cachedToolboxXML = xml;
            this._lastCacheKey = cacheKey;
            return xml;
        } catch (error) {
            log.warn(error);
            return null;
        }
    }
    onWorkspaceUpdate (data) {
        // Fase D: show loading overlay during sprite/device switch
        if (this._overlayRef.current) {
            this._overlayRef.current.style.display = 'flex';
        }

        const toolboxXML = this.getToolboxXML();

        // Two-tier update:
        // 1) Structural changes (cacheVersion changed = extension/device added/removed):
        //    dispatch full XML to Redux to rebuild sidebar + flyout
        // 2) Sprite switch (cacheVersion unchanged):
        //    only refresh the flyout with the current category, skip Redux
        if (toolboxXML) {
            if (this._toolboxCacheVersion !== this._lastToolboxCacheVersion) {
                // Structural change: full update via Redux
                if (toolboxXML !== this.props.toolboxXML) {
                    this.props.updateToolboxState(toolboxXML);
                }
                this._lastToolboxCacheVersion = this._toolboxCacheVersion;
            } else {
                // Sprite switch: only refresh the flyout for the selected category
                // No need to rebuild sidebar (categories haven't changed)
                if (this.workspace && this.workspace.toolbox_) {
                    const selectedId = this.workspace.toolbox_.getSelectedCategoryId();
                    if (this._lazyCategoryInfos[selectedId]) {
                        this._selectedCategoryId = selectedId;
                    }
                    this.workspace.toolbox_.showAll_();
                }
            }
        }

        if (this.props.vm.editingTarget && !this.props.workspaceMetrics.targets[this.props.vm.editingTarget.id]) {
            this.onWorkspaceMetricsChange();
        }

        // Remove and reattach the workspace listener (but allow flyout events)
        this.workspace.removeChangeListener(this.props.vm.blockListener);
        // Pre-load block definitions from the XML before creating blocks
        const blocksLoader = this.ScratchBlocks && this.ScratchBlocks.BlocksLoader;
        if (blocksLoader && blocksLoader.loadForXml) {
            try { blocksLoader.loadForXml(data.xml); } catch (_e) { }
        }
        // Register stubs for any unknown block types to prevent
        // goog.asserts.assertObject from throwing and aborting the load.
        var typeRegex = /type="([^"]+)"/g;
        var xmlStr = typeof data.xml === 'string' ? data.xml :
            (data.xml && data.xml.outerHTML ? data.xml.outerHTML : '');
        if (xmlStr) {
            var match;
            while ((match = typeRegex.exec(xmlStr)) !== null) {
                var blockType = match[1];
                if (!this.ScratchBlocks.Blocks[blockType]) {
                    this.ScratchBlocks.Blocks[blockType] = {};
                }
            }
        }
        const dom = this.ScratchBlocks.Xml.textToDom(data.xml);
        try {
            this.ScratchBlocks.Xml.clearWorkspaceAndLoadFromXml(dom, this.workspace);
        } catch (error) {
            // The workspace is likely incomplete. What did update should be
            // functional.
            //
            // Instead of throwing the error, by logging it and continuing as
            // normal lets the other workspace update processes complete in the
            // gui and vm, which lets the vm run even if the workspace is
            // incomplete. Throwing the error would keep things like setting the
            // correct editing target from happening which can interfere with
            // some blocks and processes in the vm.
            if (error.message) {
                error.message = `Workspace Update Error: ${error.message}`;
            }
            log.error(error);
        }
        this.workspace.addChangeListener(this.props.vm.blockListener);

        setTimeout(() => {
            if (this.workspace) {
                this.workspace.getAllBlocks(false).forEach(b => {
                    var cached = this._blockColourCache && this._blockColourCache[b.type];
                    if (cached && (cached.colour !== undefined || cached.colourSecondary !== undefined)) {
                        b.setColour(
                            cached.colour !== undefined ? cached.colour : b.colour_,
                            cached.colourSecondary,
                            cached.colourTertiary
                        );
                    } else if (b.rendered) {
                        b.updateColour();
                    }
                });
            }
        }, 100);

        if (this.props.vm.editingTarget && this.props.workspaceMetrics.targets[this.props.vm.editingTarget.id]) {
            const {scrollX, scrollY, scale} = this.props.workspaceMetrics.targets[this.props.vm.editingTarget.id];
            this.workspace.scrollX = scrollX;
            this.workspace.scrollY = scrollY;
            this.workspace.scale = scale;
            this.workspace.resize();
        }

        // Clear the undo state of the workspace since this is a
        // fresh workspace and we don't want any changes made to another sprites
        // workspace to be 'undone' here.
        this.workspace.clearUndo();

        // Fase D: hide loading overlay after workspace is fully rebuilt.
        // Use setTimeout to defer the hide so the browser paints the overlay
        // between the clear and this hide, preventing the white flash.
        if (this._overlayRef.current) {
            setTimeout(() => {
                if (this._overlayRef.current) {
                    this._overlayRef.current.style.display = 'none';
                }
            }, 0);
        }
    }
    handleScratchExtensionAdded (extensionInfo) {
        if (!extensionInfo) return;
        const {deviceId, categoryInfoArray} = extensionInfo;

        if (deviceId) {
            const dev = this.props.deviceData.find(ext => ext.deviceId === deviceId);
            if (!dev) return; // Safety guard

            const displayName = dev.name;
            this.props.onDeviceSelected(dev.deviceId, displayName, dev.type);
            this.ScratchBlocks.Device.setDevice(dev.deviceId, dev.type);
            if (dev.defaultBaudRate) {
                this.props.onSetBaudrate(dev.defaultBaudRate);
            }

            const programMode = dev.programMode || [];
            const supportUploadMode = programMode.includes('upload');
            const supportRealtimeMode = programMode.includes('realtime');

            // eslint-disable-next-line no-negated-condition
            if (supportUploadMode && supportRealtimeMode) {
                this.props.onSetSupportSwitchMode(true);

                const defaultProgramMode = dev.defaultProgramMode || 'upload';
                if (programMode.includes(defaultProgramMode)) {
                    if (defaultProgramMode === 'upload') {
                        this.props.vm.runtime.setRealtimeMode(false);
                    } else {
                        this.props.vm.runtime.setRealtimeMode(true);
                    }
                }

            } else {
                if (supportUploadMode) {
                    this.props.vm.runtime.setRealtimeMode(false);
                } else {
                    this.props.vm.runtime.setRealtimeMode(true);
                }
                this.props.onSetSupportSwitchMode(false);
            }

            if (this.deviceFakeToolboxHead) {
                this.deviceFakeToolboxHead = '';
            } else {
                this.deviceFakeToolboxHead = ' ';
            }
        }

        this._toolboxCacheVersion++;
        this._lastToolboxCacheVersion = this._toolboxCacheVersion;

        // Fase 2: Define blocks for ALL categories immediately to prevent "Ignoring non-existent field/input" errors.
        // Store device category infos for toolbox XML filtering (show one device category at a time).
        for (const categoryInfo of categoryInfoArray) {
            this._defineCategoryBlocks(categoryInfo);
            if (deviceId) {
                this._lazyCategoryInfos[categoryInfo.id] = categoryInfo;
            }
        }

        // Refresh colours for workspace blocks now that definitions are loaded
        if (this.workspace) {
            this.workspace.getAllBlocks(false).forEach(b => {
                var cached = this._blockColourCache && this._blockColourCache[b.type];
                if (cached && (cached.colour !== undefined || cached.colourSecondary !== undefined)) {
                    b.setColour(
                        cached.colour !== undefined ? cached.colour : b.colour_,
                        cached.colourSecondary,
                        cached.colourTertiary
                    );
                } else if (b.rendered) {
                    b.updateColour();
                }
            });
        }

        if (deviceId) {
            const currentDeviceCategory = this._selectedCategoryId ||
                (categoryInfoArray.length > 0 ? categoryInfoArray[0].id : null);
            if (currentDeviceCategory && this._lazyCategoryInfos[currentDeviceCategory]) {
                this._selectedCategoryId = currentDeviceCategory;
            }
        }

        // Update the toolbox with new blocks if possible, use timeout to let props update first
        setTimeout(() => {
            const toolboxXML = this.getToolboxXML();
            if (toolboxXML) {
                this.props.updateToolboxState(this.deviceFakeToolboxHead + toolboxXML);
            }
        }, 0);
    }
    handleScratchExtensionRemoved (extensionInfo) {
        if (extensionInfo && extensionInfo.deviceId) {
            this.props.onDeviceSelected(null, null, null);
            this.props.vm.runtime.setRealtimeMode(true);
            this.props.onSetSupportSwitchMode(false);
        }
        this._lazyCategoryInfos = {};
        this._selectedCategoryId = null;
        this._parsedXmlCache = {};

        this._toolboxCacheVersion++;
        this._lastToolboxCacheVersion = this._toolboxCacheVersion;
        const toolboxXML = this.getToolboxXML();
        if (toolboxXML) {
            this.props.updateToolboxState(this.deviceFakeToolboxHead + toolboxXML);
        }
    }
    handleDeviceExtensionAdded (deviceExtensionsRegister) {
        if (deviceExtensionsRegister.defineMessages) {
            this.ScratchBlocks = deviceExtensionsRegister.defineMessages(this.ScratchBlocks);
            const scratchMsgs = this.ScratchBlocks && this.ScratchBlocks.ScratchMsgs;
            const locales = scratchMsgs && scratchMsgs.locales;
            if (locales && locales.en) {
                locales.es = Object.assign({}, locales.en, locales.es || {});
                if (scratchMsgs.setLocale) {
                    scratchMsgs.setLocale('es');
                }
            }
        }
        if (deviceExtensionsRegister.defineGenerators) {
            this.ScratchBlocks = deviceExtensionsRegister.defineGenerators(this.ScratchBlocks);
        }
        if (deviceExtensionsRegister.defineBlocks) {
            this.ScratchBlocks = deviceExtensionsRegister.defineBlocks(this.ScratchBlocks);
        }

        this.setLocale(false);

        this._toolboxCacheVersion++;
        this._lastToolboxCacheVersion = this._toolboxCacheVersion;

        const toolboxXML = this.getToolboxXML();
        if (toolboxXML) {
            this.props.updateToolboxState(toolboxXML);
        }
    }
    handleDeviceExtensionRemoved () {
        this._toolboxCacheVersion++;
        this._lastToolboxCacheVersion = this._toolboxCacheVersion;
        const toolboxXML = this.getToolboxXML();
        if (toolboxXML) {
            this.props.updateToolboxState(toolboxXML);
        }
    }
    handleBlocksInfoUpdate (extensionInfo) {
        // @todo Later we should replace this to avoid all the warnings from redefining blocks.
        this.handleScratchExtensionAdded(extensionInfo);
    }
    handleCategorySelected (categoryId) {
        const extension = extensionData.find(ext => ext.extensionId === categoryId);
        if (extension && extension.launchPeripheralConnectionFlow) {
            this.handleConnectionModalStart();
        }

        this.withToolboxUpdates(() => {
            this.workspace.toolbox_.setSelectedCategoryById(categoryId);
        });
    }
    handleDeviceSelected (categoryId) {
        const device = this.props.deviceData.find(ext => ext.deviceId === categoryId);

        if (device && device.launchPeripheralConnectionFlow) {
            this.handleConnectionModalStart();
        }

        this.withToolboxUpdates(() => {
            this.workspace.toolbox_.setSelectedCategoryById(categoryId);
        });
    }
    setBlocks (blocks) {
        this.blocks = blocks;
    }
    handlePromptStart (message, defaultValue, callback, optTitle, optVarType) {
        const p = {prompt: {callback, message, defaultValue}};
        p.prompt.title = optTitle ? optTitle :
            this.ScratchBlocks.Msg.VARIABLE_MODAL_TITLE;
        p.prompt.varType = typeof optVarType === 'string' ?
            optVarType : this.ScratchBlocks.SCALAR_VARIABLE_TYPE;
        p.prompt.showVariableOptions = // This flag means that we should show variable/list options about scope
            optVarType !== this.ScratchBlocks.BROADCAST_MESSAGE_VARIABLE_TYPE &&
            p.prompt.title !== this.ScratchBlocks.Msg.RENAME_VARIABLE_MODAL_TITLE &&
            p.prompt.title !== this.ScratchBlocks.Msg.RENAME_LIST_MODAL_TITLE;
        p.prompt.showCloudOption = (optVarType === this.ScratchBlocks.SCALAR_VARIABLE_TYPE) && this.props.canUseCloud;
        this.setState(p);
    }
    handleConnectionModalStart () {
        this.props.onOpenConnectionModal();
    }
    handleStatusButtonUpdate () {
        this.ScratchBlocks.refreshStatusButtons(this.workspace);
    }
    handleSearchClear () {
        this._debouncedSearch.cancel();
        this._lastSearchQuery = '';
        this._lastAppliedSearchQuery = '';
        this.setState({searchQuery: ''}, () => {
            this._filterToolboxForSearch('');
        });
    }
    _filterToolboxForSearch (query) {
        const q = query.toLowerCase().replace(/\s+/g, '');

        if (!q) {
            this._lastAppliedSearchQuery = '';
            if (this.workspace) {
                this.workspace.updateToolbox(this.props.toolboxXML);
                this._renderedToolboxXML = this.props.toolboxXML;
            }
            return;
        }

        if (q === this._lastAppliedSearchQuery) return;
        try {
            // Cache parsed DOM — rebuild only when toolbox XML changes
            if (!this._parsedToolboxDoc || this._parsedToolboxXML !== this.props.toolboxXML) {
                const parser = new DOMParser();
                this._parsedToolboxDoc = parser.parseFromString(this.props.toolboxXML, 'text/xml');
                this._parsedToolboxXML = this.props.toolboxXML;
            }
            const doc = this._parsedToolboxDoc;

            // ── Phase 1: Collect matched opcodes ──
            const matchedOpcodes = new Set();

            BLOCK_SEARCH_DATA.forEach(entry => {
                const opcode = entry.opcode || '';
                const text = (entry.text || '').toLowerCase().replace(/\s+/g, '');
                const keywords = entry.keywords || [];

                if (opcode.toLowerCase() === q || opcode.toLowerCase().includes(q) ||
                    text === q || text.includes(q)) {
                    matchedOpcodes.add(opcode);
                }
                keywords.forEach(kw => {
                    const kwClean = kw.toLowerCase().replace(/\s+/g, '');
                    if (kwClean === q || kwClean.includes(q) || q.includes(kwClean)) {
                        matchedOpcodes.add(opcode);
                    }
                });
            });

            for (const kw in BLOCK_SEARCH_KEYWORDS) {
                const kwClean = kw.toLowerCase().replace(/\s+/g, '');
                if (kwClean === q || kwClean.includes(q) || q.includes(kwClean)) {
                    BLOCK_SEARCH_KEYWORDS[kw].forEach(op => matchedOpcodes.add(op));
                }
            }

            // ── Phase 2: Build filtered XML as string ──
            let blocksXml = '';
            let addedCount = 0;

            const categories = doc.querySelectorAll('category');
            categories.forEach(cat => {
                const catBlocks = cat.querySelectorAll('block, shadow');
                catBlocks.forEach(block => {
                    const type = block.getAttribute('type') || '';
                    if (matchedOpcodes.has(type) ||
                        type.toLowerCase().includes(q)) {
                        blocksXml += block.outerHTML;
                        addedCount++;
                    }
                });
            });

            if (addedCount === 0) {
                blocksXml = '<label text="Sin resultados: ' + query +
                    '" web-class="categoryLabel" category-label="true"/>';
            }

            const newXml = '<xml style="display: none">' +
                '<category id="searchResults" name="Resultados" colour="#1F6F5F" secondaryColour="#2FA084">' +
                blocksXml +
                '</category></xml>';

            if (this.workspace) {
                try {
                    this.workspace.updateToolbox(newXml);
                    this._lastAppliedSearchQuery = q;
                } catch (innerErr) {
                    log.warn('Search updateToolbox error:', innerErr);
                }
            }
        } catch (error) {
            log.warn('Search error:', error);
        }
    }

    _ensureBlocksLoadedForCustom_ (rawContents) {
        const blocksLoader = this.ScratchBlocks &&
            this.ScratchBlocks.BlocksLoader;
        if (blocksLoader && blocksLoader.loadForXml) {
            try { blocksLoader.loadForXml(rawContents); } catch (_e) { }
        }
    }

    _ensureBlocksLoadedForDevice_ (catId) {
        const blocksLoader = this.ScratchBlocks &&
            this.ScratchBlocks.BlocksLoader;
        if (blocksLoader && blocksLoader.loadForXml) {
            try { blocksLoader.loadForXml(catId); } catch (_e) { }
        }
    }

    _addCategorySection_ (allContents, category, blockXmls) {
        const self = this;
        const labelStr = '<xml><label text="' +
            (category.name_ || '') +
            '" id="' + (category.id_ || '') + '"' +
            ' category-label="true" web-class="categoryLabel"></label></xml>';
        let labelXml;
        try { labelXml = this.ScratchBlocks.Xml.textToDom(labelStr); } catch (_e) { return; }
        allContents.push(labelXml.firstChild);

        const seen = new Set();
        blockXmls.forEach(function (xmlStr) {
            if (seen.has(xmlStr)) return;
            seen.add(xmlStr);
            try {
                const wrapped = '<xml>' + xmlStr + '</xml>';
                const blockDom = self.ScratchBlocks.Xml.textToDom(wrapped);
                allContents.push(blockDom.firstChild);
                const sepStr = '<xml><sep gap="36"></sep></xml>';
                const sepDom = self.ScratchBlocks.Xml.textToDom(sepStr);
                allContents.push(sepDom.firstChild);
            } catch (_e) {
                // Skip invalid block XML
            }
        });
    }

    _showStrictCategory (categoryId) {
        try {
        if (!this.workspace || !this.workspace.toolbox_) return;
        const toolbox = this.workspace.toolbox_;
        const flyout = this.workspace.getFlyout();
        if (!flyout) return;

        // Find the category object
        var category = null;
        const cats = toolbox.categoryMenu_.categories_;
        for (var ci = 0; ci < cats.length; ci++) {
            if (cats[ci].id_ === categoryId) { category = cats[ci]; break; }
        }
        if (!category) return;

        this._selectedCategoryId = categoryId;

        // Build content array for this single category
        var allContents = [];

        // Create the category label (section header)
        var labelStr = '<xml><label text="' + (category.name_ || '') +
            '" id="' + (category.id_ || '') + '"' +
            ' category-label="true"' +
            ' showStatusButton="' + (category.showStatusButton_ || 'false') + '"' +
            ' web-class="categoryLabel"></label></xml>';
        try {
            var labelXml = this.ScratchBlocks.Xml.textToDom(labelStr);
            allContents.push(labelXml.firstChild);
        } catch (_e) { /* skip label if fails */ }

        // Get blocks for this category
        var catInfo = this._lazyCategoryInfos[categoryId];
        if (catInfo) {
            // Device category with lazy loading — use stored block XMLs
            var blockDefs = catInfo.blocks || [];
            var seen = new Set();
            for (var bi = 0; bi < blockDefs.length; bi++) {
                var b = blockDefs[bi];
                if (b && b.xml && !seen.has(b.xml)) {
                    seen.add(b.xml);
                    try {
                        var wrapped = '<xml>' + b.xml + '</xml>';
                        var dom = this.ScratchBlocks.Xml.textToDom(wrapped);
                        allContents.push(dom.firstChild);
                        var sep = '<xml><sep gap="36"></sep></xml>';
                        allContents.push(this.ScratchBlocks.Xml.textToDom(sep).firstChild);
                    } catch (_e) { /* skip */ }
                }
            }
            // Ensure block definitions are loaded — iterate each block XML
            var loader = this.ScratchBlocks && this.ScratchBlocks.BlocksLoader;
            if (loader && loader.loadForXml) {
                for (var _bi = 0; _bi < blockDefs.length; _bi++) {
                    if (blockDefs[_bi] && blockDefs[_bi].xml) {
                        try { loader.loadForXml(blockDefs[_bi].xml); } catch (_e) { }
                    }
                }
            }
        } else {
            // Standard / custom category
            var raw = category.getContents();
            var items = [];
            if (typeof raw === 'string') {
                var cb = this.workspace.getToolboxCategoryCallback(raw);
                if (cb) { try { items = cb(this.workspace); } catch (_e) { } }
                var loader = this.ScratchBlocks && this.ScratchBlocks.BlocksLoader;
                if (loader && loader.loadForXml) {
                    try {
                        if (raw === 'VARIABLE') loader.load('data');
                        else if (raw === 'PROCEDURE') loader.load('procedures');
                        else loader.loadForXml(raw);
                    } catch (_e) { }
                }
            } else if (raw && raw.length > 0) {
                items = raw;
                // Pre-load block definitions same as toolbox.js showAll_()
                var loader = this.ScratchBlocks && this.ScratchBlocks.BlocksLoader;
                if (loader && loader.loadForXml) {
                    for (var _ri = 0; _ri < raw.length; _ri++) {
                        if (raw[_ri] && raw[_ri].outerHTML) {
                            try { loader.loadForXml(raw[_ri]); } catch (_e) { }
                        }
                    }
                }
            }
            for (var ii = 0; ii < items.length; ii++) {
                var item = items[ii];
                if (!item || !item.tagName) continue;
                var tagName = item.tagName.toUpperCase();
                if (tagName === 'BLOCK' || tagName === 'SHADOW' ||
                    tagName === 'LABEL' || tagName === 'BUTTON' ||
                    tagName === 'SEP' || tagName === 'TEXT') {
                    allContents.push(item);
                    if (tagName === 'BLOCK' || tagName === 'SHADOW') {
                        var sep = '<xml><sep gap="36"></sep></xml>';
                        allContents.push(this.ScratchBlocks.Xml.textToDom(sep).firstChild);
                    }
                }
            }
        }

        // Show strictly this category's content — flyout.show() internally
        // calls clearOldBlocks_(), workspace.clear(), and resets scroll.
        if (allContents.length > 0) {
            flyout.show(allContents);
        }
        // Ensure scroll is at top (redundant but safe)
        if (flyout.setScrollPos) {
            flyout.setScrollPos(0);
        }
        } catch (_) { /* ignore */ }
    }

    handleSearchChange (e) {
        const query = e.target.value;
        this.setState({searchQuery: query});
        if (query !== this._lastSearchQuery) {
            this._lastSearchQuery = query;
            this._debouncedSearch(query);
        }
    }
    ensureGenerators_ (generator) {
        if (!generator) return;
        for (const blockType in this.ScratchBlocks.Blocks) {
            if (typeof generator[blockType] !== 'function') {
                generator[blockType] = function () { return ''; };
            }
        }
    }
    workspaceToCode () {
        let code;
        try {
            const generatorName = getGeneratorNameFromDeviceType(this.props.deviceType);
            const generator = this.ScratchBlocks[generatorName];
            this.ensureGenerators_(generator);
            code = generator.workspaceToCode(this.workspace);
        } catch (e) {
            code = e.message;
        }
        return code;
    }
    handleToolboxUploadFinish () {
        this.props.onToolboxDidUpdate();
    }
    onCodeNeedUpdate () {
        if (this.props.isCodeEditorLocked) {
            if (this.props.isRealtimeMode === false) {
                this.props.onSetCodeEditorValue(this.workspaceToCode());
            }
        } else {
            this.props.onCodeEditorIsUnlocked();
        }
    }
    handleOpenSoundRecorder () {
        this.props.onOpenSoundRecorder();
    }

    /*
     * Pass along information about proposed name and variable options (scope and isCloud)
     * and additional potentially conflicting variable names from the VM
     * to the variable validation prompt callback used in openblock-blocks.
     */
    handlePromptCallback (input, variableOptions) {
        this.state.prompt.callback(
            input,
            this.props.vm.runtime.getAllVarNamesOfType(this.state.prompt.varType),
            variableOptions);
        this.handlePromptClose();
    }
    handlePromptClose () {
        this.setState({prompt: null});
    }
    handleCustomProceduresClose (data) {
        this.props.onRequestCloseCustomProcedures(data);
        const ws = this.workspace;
        ws.refreshToolboxSelection_();
        ws.toolbox_.setSelectedCategoryById('myBlocks');
    }
    handleDrop (dragInfo) {
        fetch(dragInfo.payload.bodyUrl)
            .then(response => response.json())
            .then(blocks => this.props.vm.shareBlocksToTarget(blocks, this.props.vm.editingTarget.id))
            .then(() => {
                this.props.vm.refreshWorkspace();
                this.updateToolbox(); // To show new variables/custom blocks
            });
    }
    render () {
        /* eslint-disable no-unused-vars */
        const {
            anyModalVisible,
            canUseCloud,
            customProceduresVisible,
            deviceData,
            deviceId,
            deviceName,
            deviceLibraryVisible,
            deviceType,
            peripheralName,
            extensionLibraryVisible,
            options,
            stageSize,
            vm,
            isCodeEditorLocked,
            isRealtimeMode,
            isRtl,
            isVisible,
            locale,
            messages,
            onActivateColorPicker,
            onDeviceSelected,
            onOpenConnectionModal,
            onOpenSoundRecorder,
            onToolboxWillUpdate,
            onToolboxDidUpdate,
            updateToolboxState,
            onActivateCustomProcedures,
            onCodeEditorIsUnlocked,
            onRequestCloseExtensionLibrary,
            onRequestCloseDeviceLibrary,
            onRequestCloseCustomProcedures,
            onSetCodeEditorValue,
            onSetSupportSwitchMode,
            onSetBaudrate,
            onShowMessageBox,
            toolboxXML,
            updateMetrics: updateMetricsProp,
            workspaceMetrics,
            ...props
        } = this.props;
        /* eslint-enable no-unused-vars */
        return (
            <React.Fragment>
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    position: 'relative'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '6px 10px',
                        height: 42,
                        flexShrink: 0,
                        background: '#FFFFFF',
                        borderBottom: '1px solid rgba(0,0,0,0.08)',
                        zIndex: 10,
                        boxSizing: 'border-box'
                    }}>
                        <input
                            type="text"
                            placeholder="Buscar bloques..."
                            value={this.state.searchQuery}
                            onChange={this.handleSearchChange}
                            style={{
                                flex: 1,
                                padding: '4px 8px',
                                fontSize: '0.75rem',
                                border: '1px solid rgba(0,0,0,0.12)',
                                borderRadius: 4,
                                outline: 'none',
                                fontFamily: 'inherit'
                            }}
                        />
                        {this.state.searchQuery ? (
                            <span
                                onClick={this.handleSearchClear}
                                style={{
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    fontWeight: 700,
                                    color: '#fff',
                                    padding: '2px 8px',
                                    borderRadius: '50%',
                                    background: '#999',
                                    marginLeft: 6,
                                    lineHeight: '1.4rem',
                                    userSelect: 'none'
                                }}
                                title="Limpiar búsqueda"
                            >✕</span>
                        ) : null}
                    </div>
                    <div style={{
                        flex: 1,
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <DroppableBlocks
                            componentRef={this.setBlocks}
                            onDrop={this.handleDrop}
                            isFlyoutHidden={this.state.isFlyoutHidden}
                            {...props}
                        />
                        <StrictFlyout
                            workspace={this.workspace}
                            scratchBlocks={this.ScratchBlocks}
                            searchQuery={this.state.searchQuery}
                            onSearchChange={this.handleSearchChange}
                            onSearchClear={this.handleSearchClear}
                        />
                        <div ref={this._overlayRef} style={{
                            position: 'absolute',
                            inset: 0,
                            zIndex: 100,
                            background: 'rgba(238, 238, 238, 0.85)',
                            display: 'none',
                            alignItems: 'center',
                            justifyContent: 'center',
                            pointerEvents: 'none',
                            transition: 'opacity 0.15s ease'
                        }}>
                            <div style={{
                                width: 32,
                                height: 32,
                                border: '3px solid #1F6F5F',
                                borderTopColor: 'transparent',
                                borderRadius: '50%',
                                animation: 'blocklySpinner 0.6s linear infinite'
                            }} />
                        </div>
                    </div>
                </div>
                {this.state.prompt ? (
                    <Prompt
                        defaultValue={this.state.prompt.defaultValue}
                        isStage={vm.runtime.getEditingTarget() ? vm.runtime.getEditingTarget().isStage : false}
                        showListMessage={this.state.prompt.varType === this.ScratchBlocks.LIST_VARIABLE_TYPE}
                        label={this.state.prompt.message}
                        showCloudOption={this.state.prompt.showCloudOption}
                        showVariableOptions={this.state.prompt.showVariableOptions}
                        title={this.state.prompt.title}
                        vm={vm}
                        onCancel={this.handlePromptClose}
                        onOk={this.handlePromptCallback}
                    />
                ) : null}
                {deviceLibraryVisible ? (
                    <DeviceLibrary
                        vm={vm}
                        onDeviceSelected={this.handleDeviceSelected}
                        onRequestClose={onRequestCloseDeviceLibrary}
                    />
                ) : null}
                {extensionLibraryVisible ? (
                    <ExtensionLibrary
                        vm={vm}
                        onCategorySelected={this.handleCategorySelected}
                        onRequestClose={onRequestCloseExtensionLibrary}
                    />
                ) : null}
                {customProceduresVisible ? (
                    <CustomProcedures
                        options={{
                            media: options.media
                        }}
                        onRequestClose={this.handleCustomProceduresClose}
                    />
                ) : null}
            </React.Fragment>
        );
    }
}

Blocks.propTypes = {
    anyModalVisible: PropTypes.bool,
    canUseCloud: PropTypes.bool,
    customProceduresVisible: PropTypes.bool,
    deviceData: PropTypes.instanceOf(Array).isRequired,
    deviceId: PropTypes.string,
    deviceName: PropTypes.string,
    deviceType: PropTypes.string,
    peripheralName: PropTypes.string,
    deviceLibraryVisible: PropTypes.bool,
    extensionLibraryVisible: PropTypes.bool,
    isCodeEditorLocked: PropTypes.bool.isRequired,
    isRealtimeMode: PropTypes.bool,
    isRtl: PropTypes.bool,
    isVisible: PropTypes.bool,
    locale: PropTypes.string.isRequired,
    messages: PropTypes.oneOfType([
        PropTypes.objectOf(PropTypes.string),
        PropTypes.shape({
            format: PropTypes.func,
            message: PropTypes.string
        })
    ]),
    onActivateColorPicker: PropTypes.func,
    onActivateCustomProcedures: PropTypes.func,
    onCodeEditorIsUnlocked: PropTypes.func,
    onDeviceSelected: PropTypes.func,
    onOpenConnectionModal: PropTypes.func,
    onOpenSoundRecorder: PropTypes.func,
    onToolboxWillUpdate: PropTypes.func,
    onToolboxDidUpdate: PropTypes.func,
    onRequestCloseCustomProcedures: PropTypes.func,
    onRequestCloseExtensionLibrary: PropTypes.func,
    onRequestCloseDeviceLibrary: PropTypes.func,
    options: PropTypes.shape({
        media: PropTypes.string,
        zoom: PropTypes.shape({
            controls: PropTypes.bool,
            wheel: PropTypes.bool,
            startScale: PropTypes.number
        }),
        colours: PropTypes.shape({
            workspace: PropTypes.string,
            flyout: PropTypes.string,
            toolbox: PropTypes.string,
            toolboxSelected: PropTypes.string,
            scrollbar: PropTypes.string,
            scrollbarHover: PropTypes.string,
            insertionMarker: PropTypes.string,
            insertionMarkerOpacity: PropTypes.number,
            fieldShadow: PropTypes.string,
            dragShadowOpacity: PropTypes.number
        }),
        comments: PropTypes.bool,
        collapse: PropTypes.bool
    }),
    onSetBaudrate: PropTypes.func.isRequired,
    onSetCodeEditorValue: PropTypes.func,
    onSetSupportSwitchMode: PropTypes.func,
    onShowMessageBox: PropTypes.func.isRequired,
    stageSize: PropTypes.oneOf(Object.keys(STAGE_DISPLAY_SIZES)).isRequired,
    toolboxXML: PropTypes.string,
    updateMetrics: PropTypes.func,
    updateToolboxState: PropTypes.func,
    vm: PropTypes.instanceOf(VM).isRequired,
    workspaceMetrics: PropTypes.shape({
        targets: PropTypes.objectOf(PropTypes.object)
    })
};

Blocks.defaultOptions = {
    zoom: {
        controls: true,
        wheel: true,
        startScale: BLOCKS_DEFAULT_SCALE
    },
    grid: {
        spacing: 40,
        length: 2,
        colour: '#ddd'
    },
    colours: {
        workspace: '#F9F9F9',
        flyout: '#F9F9F9',
        toolbox: '#FFFFFF',
        toolboxSelected: '#E9EEF2',
        scrollbar: '#CECDCE',
        scrollbarHover: '#CECDCE',
        insertionMarker: '#000000',
        insertionMarkerOpacity: 0.2,
        fieldShadow: 'rgba(255, 255, 255, 0.3)',
        dragShadowOpacity: 0.6
    },
    comments: true,
    collapse: false,
    sounds: false,
    scrollbars: true,
    trashcan: true
};

Blocks.defaultProps = {
    isVisible: true,
    options: Blocks.defaultOptions
};

const mapStateToProps = state => ({
    anyModalVisible: (
        Object.keys(state.scratchGui.modals).some(key => state.scratchGui.modals[key]) ||
        state.scratchGui.mode.isFullScreen
    ),
    deviceData: state.scratchGui.deviceData.deviceData,
    deviceId: state.scratchGui.device.deviceId,
    deviceName: state.scratchGui.device.deviceName,
    deviceType: state.scratchGui.device.deviceType,
    peripheralName: state.scratchGui.connectionModal.peripheralName,
    deviceLibraryVisible: state.scratchGui.modals.deviceLibrary,
    extensionLibraryVisible: state.scratchGui.modals.extensionLibrary,
    isCodeEditorLocked: state.scratchGui.code.isCodeEditorLocked,
    isRealtimeMode: state.scratchGui.programMode.isRealtimeMode,
    isRtl: state.locales.isRtl,
    locale: state.locales.locale,
    messages: state.locales.messages,
    toolboxXML: state.scratchGui.toolbox.toolboxXML,
    customProceduresVisible: state.scratchGui.customProcedures.active,
    workspaceMetrics: state.scratchGui.workspaceMetrics
});

const mapDispatchToProps = dispatch => ({
    onActivateColorPicker: callback => dispatch(activateColorPicker(callback)),
    onActivateCustomProcedures: (data, callback) => dispatch(activateCustomProcedures(data, callback)),
    onDeviceSelected: (id, name, type) => {
        dispatch(setDeviceId(id));
        dispatch(setDeviceName(name));
        dispatch(setDeviceType(type));
    },
    onOpenConnectionModal: () => {
        dispatch(openConnectionModal());
    },
    onOpenSoundRecorder: () => {
        dispatch(activateTab(SOUNDS_TAB_INDEX));
        dispatch(openSoundRecorder());
    },
    onRequestCloseExtensionLibrary: () => {
        dispatch(closeExtensionLibrary());
    },
    onRequestCloseDeviceLibrary: () => {
        dispatch(closeDeviceLibrary());
    },
    onRequestCloseCustomProcedures: data => {
        dispatch(deactivateCustomProcedures(data));
    },
    onSetBaudrate: baudrate => dispatch(setBaudrate(baudrate)),
    onToolboxWillUpdate: () => {
        dispatch(setIsUpdating(true));
    },
    onToolboxDidUpdate: () => {
        dispatch(setIsUpdating(false));
    },
    updateToolboxState: toolboxXML => {
        dispatch(updateToolbox(toolboxXML));
    },
    updateMetrics: metrics => {
        dispatch(updateMetrics(metrics));
    },
    onSetCodeEditorValue: value => {
        dispatch(setCodeEditorValue(value));
    },
    onSetSupportSwitchMode: state => dispatch(setSupportSwitchMode(state)),
    onCodeEditorIsUnlocked: () => showAlertWithTimeout(dispatch, 'codeEditorIsUnlocked')
});

export default errorBoundaryHOC('Blocks')(
    connect(
        mapStateToProps,
        mapDispatchToProps
    )(Blocks)
);
