import classNames from 'classnames';
import {connect} from 'react-redux';
import {compose} from 'redux';
import {defineMessages, FormattedMessage, injectIntl, intlShape} from 'react-intl';
import PropTypes from 'prop-types';
import bindAll from 'lodash.bindall';
import bowser from 'bowser';
import React from 'react';

import VM from 'openblock-vm';

// Conditional Electron import for desktop-specific save-to-path feature.
// In web mode, ipcRenderer stays null and save falls back to download dialog.
let ipcRenderer = null;
try {
    ipcRenderer = require('electron').ipcRenderer;
} catch (e) {
    // Not in Electron environment
}

import Box from '../box/box.jsx';
import Button from '../button/button.jsx';
import CommunityButton from './community-button.jsx'; // eslint-disable-line no-unused-vars
import ShareButton from './share-button.jsx'; // eslint-disable-line no-unused-vars
import {ComingSoonTooltip} from '../coming-soon/coming-soon.jsx';
import Divider from '../divider/divider.jsx';
import LanguageSelector from '../../containers/language-selector.jsx';
import SaveStatus from './save-status.jsx'; // eslint-disable-line no-unused-vars
import ProjectWatcher from '../../containers/project-watcher.jsx'; // eslint-disable-line no-unused-vars
import MenuBarMenu from './menu-bar-menu.jsx';
import {MenuItem, MenuSection} from '../menu/menu.jsx';
import ProjectTitleInput from './project-title-input.jsx';
import AuthorInfo from './author-info.jsx';
import AccountNav from '../../containers/account-nav.jsx'; // eslint-disable-line no-unused-vars
import LoginDropdown from './login-dropdown.jsx'; // eslint-disable-line no-unused-vars
import SB3Downloader from '../../containers/sb3-downloader.jsx';
import TurboMode from '../../containers/turbo-mode.jsx';
import MenuBarHOC from '../../containers/menu-bar-hoc.jsx';
import {isScratchDesktop} from '../../lib/isScratchDesktop';
import {UPDATE_MODAL_STATE} from '../../lib/update-state.js';

import {
    openTipsLibrary,
    openUploadProgress,
    openUpdateModal,
    openConnectionModal,
    openDeviceLibrary
} from '../../reducers/modals';
import {setPlayer} from '../../reducers/mode';
import {
    autoUpdateProject,
    getIsUpdating,
    getIsShowingProject,
    manualUpdateProject,
    requestNewProject,
    remixProject,
    saveProjectAsCopy
} from '../../reducers/project-state';
import {
    openAboutMenu,
    closeAboutMenu,
    aboutMenuOpen,
    openAccountMenu,
    closeAccountMenu,
    accountMenuOpen,
    openFileMenu,
    closeFileMenu,
    fileMenuOpen,
    openEditMenu,
    closeEditMenu,
    editMenuOpen,
    openSettingMenu,
    closeSettingMenu,
    settingMenuOpen,
    openLanguageMenu,
    closeLanguageMenu,
    languageMenuOpen,
    openLoginMenu,
    closeLoginMenu,
    loginMenuOpen
} from '../../reducers/menus';
import {setStageSize} from '../../reducers/stage-size';
import {setUploadMode, setRealtimeMode} from '../../reducers/program-mode';
import {setRealtimeConnection, clearConnectionModalPeripheralName, setWaitingReconnect} from '../../reducers/connection-modal';
import {setUpdate} from '../../reducers/update';
import {STAGE_SIZE_MODES} from '../../lib/layout-constants';

import collectMetadata from '../../lib/collect-metadata';

import styles from './menu-bar.css';

import helpIcon from '../../lib/assets/icon--tutorials.svg';
// import mystuffIcon from './icon--mystuff.png';
// import profileIcon from './icon--profile.png';
import dropdownCaret from './dropdown-caret.svg';
import languageIcon from '../../../../../src/branding/stblock-icon.png';
import aboutIcon from './icon--about.svg';
import saveIcon from './icon--save.svg';
import wikiIcon from './icon--wiki.svg';
import fileIcon from './icon--file.svg';
import editIcon from './icon--edit.svg';

import stblockLogo from '../../../../../src/branding/stb-academy-logo.png';
import stblockLogoSmall from '../../../../../src/branding/stblock-icon.png';

import sharedMessages from '../../lib/shared-messages';

import Switch from 'react-switch';

import deviceIcon from './icon--device.svg';
import disconnectedIcon from './icon--disconnected.svg';
import connectedIcon from './icon--connected.svg';
import screenshotIcon from './icon--screenshot.svg';
import settingIcon from './icon--setting.svg';

import uploadFirmwareIcon from './icon--upload-firmware.svg';
import saveSvgAsPng from 'openblock-save-svg-as-png';
import {showAlertWithTimeout} from '../../reducers/alerts';

const BLOCKLY_THEME_CSS = `
/* Light mode (default) — overrides Blockly baked inline SVG colors */
.blocklyMainBackground {
  fill: #F9F9F9 !important;
}
.blocklySvg {
  background-color: #F9F9F9 !important;
}
.blocklyFlyoutBackground {
  fill: #F9F9F9 !important;
  fill-opacity: 1 !important;
}
.blocklyScrollbarHandle {
  fill: #CECDCE !important;
}
.blocklyFlyout .blocklyScrollbarHandle {
  fill: #CECDCE !important;
}

/* Dark mode overrides */
html.dark-theme .blocklyMainBackground {
  fill: var(--ui-tertiary) !important;
}
html.dark-theme .blocklySvg {
  background-color: var(--ui-tertiary) !important;
}
html.dark-theme .blocklyFlyoutBackground {
  fill: var(--ui-tertiary) !important;
  fill-opacity: 1 !important;
}
html.dark-theme .blocklyScrollbarHandle {
  fill: #333 !important;
}
html.dark-theme .blocklyFlyout .blocklyScrollbarHandle {
  fill: #333 !important;
}
html.dark-theme .blocklyWorkspace {
  background-color: transparent !important;
}
`;

const DARK_MODE_CSS = `
html.dark-theme {
  --bg-ng-1: #121212;
  --bg-ng-2: #1f1f1f;
  --bg-ng-3: #383838;
  --ui-primary: #121212;
  --ui-secondary: #1f1f1f;
  --ui-tertiary: #383838;
  --ui-white: #121212;
  --ui-white-dim: rgba(0, 0, 0, 0.75);
  --ui-white-transparent: rgba(0, 0, 0, 0.25);
  --ui-modal-overlay: rgba(0, 0, 0, 0.85);
  --ui-black-transparent: rgba(255, 255, 255, 0.10);
  --text-primary: #ffffff;
  --text-primary-transparent: rgba(255, 255, 255, 0.75);
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-subtler: rgba(255, 255, 255, 0.04);
  --motion-primary: #4fc3a1;
  --motion-tertiary: #3aa886;
  --motion-transparent: rgba(79, 195, 161, 0.35);
  --motion-light-transparent: rgba(79, 195, 161, 0.15);
  --red-primary: #ef5350;
  --red-tertiary: #c62828;
  --sound-primary: #ce93d8;
  --sound-tertiary: #ab47bc;
  --control-primary: #ffb74d;
  --data-primary: #ff8a65;
  --pen-primary: #81c784;
  --pen-transparent: rgba(129, 199, 132, 0.25);
  --error-primary: #ef5350;
  --error-light: #e57373;
  --error-transparent: rgba(239, 83, 80, 0.25);
  --extensions-primary: #81c784;
  --extensions-tertiary: #66bb6a;
  --extensions-transparent: rgba(129, 199, 132, 0.35);
  --extensions-light: #2e7d32;
  --drop-highlight: #4fc3a1;
  --cl-fnt-1: #ffffff;
  --cl-fnt-2: #b0b0b0;
  --cl-brd-1: var(--motion-primary);
}
html.dark-theme body {
  background-color: var(--ui-primary) !important;
}

html.dark-theme [class*="sprite-selector"] {
  background: var(--ui-secondary) !important;
  border-color: var(--border-subtler) !important;
}

html.dark-theme [class*="sprite-selector-item"] {
  background: var(--ui-primary) !important;
  border-color: var(--border-subtler) !important;
  box-shadow: none !important;
}

html.dark-theme [class*="sprite-info"] {
  background: var(--ui-secondary) !important;
  border-bottom-color: var(--border-subtler) !important;
}

html.dark-theme [class*="stage-selector"] {
  background: var(--ui-secondary) !important;
  border-color: var(--border-subtler) !important;
}

html.dark-theme [class*="stage-selector"] [class*="header"] {
  background-color: var(--ui-primary) !important;
}

html.dark-theme .blocklyFlyout {
  background-color: var(--ui-secondary) !important;
  border-color: var(--border-subtler) !important;
}

html.dark-theme .blocklyToolboxDiv {
  background-color: var(--ui-secondary) !important;
  border-right-color: var(--border-subtler) !important;
}

html.dark-theme .blocklyDropDownDiv {
  background-color: var(--ui-secondary) !important;
  border-color: var(--border-subtler) !important;
}

html.dark-theme .blocklyDropDownContent {
  color: var(--text-primary) !important;
}

html.dark-theme .blocklyWidgetDiv .go-menu {
  background-color: var(--ui-secondary) !important;
  border-color: var(--border-subtler) !important;
}

html.dark-theme .blocklyWidgetDiv .go-menuitem {
  color: var(--text-primary) !important;
}

html.dark-theme .blocklyWidgetDiv .go-menuitem:hover {
  background-color: rgba(255, 255, 255, 0.1) !important;
}

html.dark-theme .blocklyWidgetDiv .go-submenu {
  background-color: var(--ui-secondary) !important;
  border-color: var(--border-subtler) !important;
}

html.dark-theme [class*="blocks"] [class*="searchClearBtn"] {
  color: var(--text-primary) !important;
  background-color: var(--ui-tertiary) !important;
}

html.dark-theme [class*="blocks"] [class*="loadingOverlay"] {
  background-color: rgba(10, 10, 10, 0.85) !important;
}

html.dark-theme [class*="gui"] [class*="tab"] {
  color: var(--text-primary) !important;
  border-color: var(--border-subtler) !important;
}

html.dark-theme [class*="gui"] [class*="tab-list"] {
  border-bottom-color: var(--border-subtler) !important;
}

html.dark-theme [class*="gui"] [class*="tabs"] {
  border-left-color: var(--border-subtler) !important;
}

html.dark-theme [class*="modal-content"] {
  background-color: var(--ui-secondary) !important;
}

html.dark-theme [class*="alert"] {
  background-color: var(--ui-primary) !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3) !important;
}

html.dark-theme [class*="alert"] [class*="alert-title"] {
  color: var(--text-primary) !important;
}

html.dark-theme [class*="alert"] [class*="alert-message"] {
  color: var(--text-primary) !important;
}

html.dark-theme [class*="alert"] [class*="alert-connection-button"] {
  background-color: var(--motion-primary) !important;
}

html.dark-theme [class*="library-item"] {
  background-color: var(--ui-primary) !important;
}

html.dark-theme [class*="card"] [class*="step-image"] {
  background-color: var(--ui-primary) !important;
  border-color: var(--border-subtler) !important;
}

html.dark-theme [class*="prompt"],
html.dark-theme [class*="question"],
html.dark-theme [class*="slider-prompt"] {
  background-color: var(--ui-secondary) !important;
}

html.dark-theme [class*="prompt"] [class*="button-row"] button,
html.dark-theme [class*="custom-procedures"] [class*="button-row"] button,
html.dark-theme [class*="record-modal"] [class*="button-row"] button,
html.dark-theme [class*="crash-message"] [class*="reloadButton"] {
  background-color: var(--ui-primary) !important;
  color: var(--text-primary) !important;
}

html.dark-theme [class*="custom-procedures"] [class*="option-card"] {
  background-color: var(--ui-primary) !important;
}

html.dark-theme [class*="selector"] {
  background-color: var(--ui-secondary) !important;
}

html.dark-theme [class*="asset-panel"] {
  background-color: var(--ui-secondary) !important;
}

html.dark-theme [class*="sound-editor"] [class*="button"] {
  background-color: var(--ui-primary) !important;
}

html.dark-theme [class*="sound-editor"] [class*="waveform-container"] {
  background-color: rgba(206, 147, 216, 0.08) !important;
}

html.dark-theme [class*="connection-modal"] [class*="signal-bar"] {
  background-color: var(--ui-tertiary) !important;
}

html.dark-theme [class*="connection-modal"] input::after {
  background-color: var(--ui-primary) !important;
  border-color: var(--border-subtler) !important;
}

html.dark-theme [class*="connection-modal"] button:hover {
  background-color: var(--motion-tertiary) !important;
}

html.dark-theme [class*="menu-bar"] [class*="pinout-badge"] {
  background-color: var(--motion-primary) !important;
  border-color: white !important;
}

html.dark-theme [class*="stage"] [class*="green-flag-overlay"] {
  background-color: rgba(0, 0, 0, 0.6) !important;
}

html.dark-theme [class*="stage"] [class*="green-flag-overlay-wrapper"] {
  background-color: rgba(0, 0, 0, 0.5) !important;
}

html.dark-theme [class*="context-menu"] {
  box-shadow: 0 0 8px rgba(0, 0, 0, 0.4) !important;
}

html.dark-theme [class*="hardware-console"] [class*="console-menu-warpper"] {
  border-top-color: var(--border-subtler) !important;
}

html.dark-theme [class*="hardware-console"] [class*="menu"] {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3) !important;
}

html.dark-theme [class*="monitor"] {
  box-shadow: 0 0 4px rgba(255, 255, 255, 0.1) !important;
}

html.dark-theme [class*="monitor"] [class*="input-wrapper"] {
  background-color: rgba(255, 255, 255, 0.1) !important;
}

html.dark-theme [class*="library"] [class*="extra-control-button"] {
  border-color: rgba(79, 195, 161, 0.18) !important;
  background-color: rgba(79, 195, 161, 0.1) !important;
  color: var(--motion-primary) !important;
}

html.dark-theme [class*="telemetry-modal"] [class*="radio-buttons"] label {
  background-color: var(--ui-primary) !important;
}

html.dark-theme [class*="telemetry-modal"] input[type="radio"] {
  border-color: var(--border-subtler) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] {
  --pinout-bg: var(--ui-primary);
  --pinout-surface: var(--ui-secondary);
  --pinout-text: var(--text-primary);
  --pinout-muted: #8b949e;
  --pinout-border: var(--border-subtler);
  --pinout-green: #4fc3a1;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="overlay"] {
  background-color: rgba(0, 0, 0, 0.7) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="modal"] {
  background-color: var(--pinout-bg) !important;
  color: var(--pinout-text) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="header"] {
  background-color: var(--pinout-surface) !important;
  border-bottom-color: var(--pinout-border) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="body"] {
  background-color: var(--pinout-bg) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="footer"] {
  background-color: var(--pinout-surface) !important;
  border-top-color: var(--pinout-border) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] span,
html.dark-theme [class*="stbboard-pinout-modal"] div:not([class*="svg"]):not([class*="overlay"]) {
  color: var(--pinout-text) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="pin-info"] {
  background-color: var(--pinout-surface) !important;
  color: var(--pinout-text) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="legend"] {
  background-color: var(--pinout-surface) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="search"] input {
  background-color: var(--pinout-surface) !important;
  border-color: var(--pinout-border) !important;
  color: var(--pinout-text) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="badge"] {
  background-color: var(--pinout-surface) !important;
  color: var(--pinout-text) !important;
  border-color: var(--pinout-border) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="grid"] {
  background-color: var(--pinout-bg) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="cell"] {
  background-color: var(--pinout-surface) !important;
  border-color: var(--pinout-border) !important;
  color: var(--pinout-text) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="pin-active"] {
  background-color: rgba(79, 195, 161, 0.2) !important;
  border-color: var(--pinout-green) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="tag-green"] {
  background-color: rgba(79, 195, 161, 0.15) !important;
  color: var(--pinout-green) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="tag-red"] {
  background-color: rgba(239, 83, 80, 0.15) !important;
  color: #ef5350 !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="tag-yellow"] {
  background-color: rgba(255, 183, 77, 0.15) !important;
  color: #ffb74d !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="error-msg"] {
  background-color: rgba(239, 83, 80, 0.1) !important;
  border-color: rgba(239, 83, 80, 0.3) !important;
  color: #ef5350 !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="version"] {
  color: var(--pinout-muted) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="divider"] {
  border-color: var(--pinout-border) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="close"] {
  color: var(--pinout-muted) !important;
}

html.dark-theme [class*="stbboard-pinout-modal"] [class*="close"]:hover {
  color: var(--pinout-text) !important;
  background-color: rgba(255, 255, 255, 0.1) !important;
}

html.dark-theme [class*="menu-bar"] input[class*="title-field"] {
  background-color: rgba(255, 255, 255, 0.08) !important;
  color: var(--text-primary) !important;
}

html.dark-theme [class*="filter"] {
  background-color: var(--ui-secondary) !important;
}

html.dark-theme .questionWidget {
  background-color: var(--ui-secondary) !important;
  color: var(--text-primary) !important;
}

html.dark-theme [class*="outlined-button"]:hover {
  background-color: var(--drop-highlight) !important;
  color: white !important;
}

html.dark-theme [class*="tab-panel"] {
  background-color: var(--ui-primary) !important;
}

html.dark-theme [class*="editor-wrapper"] {
  background-color: var(--ui-primary) !important;
}

html.dark-theme [class*="editor-wrapper"] > div {
  background-color: var(--bg-ng-1) !important;
}

html.dark-theme [class*="blocks-wrapper"] {
  background-color: var(--ui-primary) !important;
}

html.dark-theme [class*="blocks"] [class*="searchBar"] {
  background-color: var(--ui-tertiary) !important;
  border-bottom-color: var(--border-subtler) !important;
}

html.dark-theme [class*="blocks"] [class*="searchInput"] {
  background-color: var(--ui-primary) !important;
  border-color: var(--border-subtler) !important;
  color: var(--text-primary) !important;
}

html.dark-theme [class*="stage-header-wrapper-overlay"] {
  background-color: var(--ui-primary) !important;
}

html.dark-theme [class*="hardware-header-wrapper"] {
  background-color: transparent !important;
}

html.dark-theme [class*="hardware-wrapper"] {
  background-color: var(--bg-ng-1) !important;
}

html.dark-theme [class*="code-editor-wrapper"] {
  background-color: var(--ui-primary) !important;
}

html.dark-theme [class*="hardware-console-wrapper"] {
  background-color: var(--ui-primary) !important;
}

html.dark-theme [class*="hardware-console-wrapper"] > div {
  background-color: var(--bg-ng-1) !important;
}

html.dark-theme [class*="console-array"] {
  background-color: var(--ui-primary) !important;
}

html.dark-theme [class*="console-menu-warpper"] {
  border-top-color: var(--border-subtler) !important;
}

html.dark-theme [class*="library-scroll-grid"] {
  background-color: var(--bg-ng-1) !important;
}

html.dark-theme [class*="library"] [class*="filter-bar"] {
  background-color: var(--bg-ng-1) !important;
}

html.dark-theme [class*="connection-modal"] [class*="bottom-area"] {
  background-color: var(--bg-ng-1) !important;
}

html.dark-theme [class*="connection-modal"] [class*="body-head-area"] {
  background-color: var(--bg-ng-1) !important;
}

html.dark-theme [class*="gui"] [class*="tab"] {
  background-color: var(--ui-secondary) !important;
}
html.dark-theme [class*="gui"] [class*="tab"].is-selected {
  background-color: var(--ui-primary) !important;
  border-bottom-color: var(--ui-primary) !important;
}

html.dark-theme, html.dark-theme * {
  transition: background-color 0.35s ease, color 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
}

html.dark-theme [class*="watermark"] {
  display: none !important;
}
`;

const ariaMessages = defineMessages({
    language: {
        id: 'gui.menuBar.LanguageSelector',
        defaultMessage: 'language selector',
        description: 'accessibility text for the language selection menu'
    },
    tutorials: {
        id: 'gui.menuBar.tutorialsLibrary',
        defaultMessage: 'Tutorials',
        description: 'accessibility text for the tutorials button'
    },
    community: {
        id: 'gui.menuBar.community',
        defaultMessage: 'Open Community',
        description: 'accessibility text for the community button'
    },
    wiki: {
        id: 'gui.menuBar.wiki',
        defaultMessage: 'STB Academy',
        description: 'accessibility text for the STB Academy button'
    }
});

const MenuBarItemTooltip = ({
    children,
    className,
    enable,
    id,
    place = 'bottom'
}) => {
    if (enable) {
        return (
            <React.Fragment>
                {children}
            </React.Fragment>
        );
    }
    return (
        <ComingSoonTooltip
            className={classNames(styles.comingSoon, className)}
            place={place}
            tooltipClassName={styles.comingSoonTooltip}
            tooltipId={id}
        >
            {children}
        </ComingSoonTooltip>
    );
};


MenuBarItemTooltip.propTypes = {
    children: PropTypes.node,
    className: PropTypes.string,
    enable: PropTypes.bool,
    id: PropTypes.string,
    place: PropTypes.oneOf(['top', 'bottom', 'left', 'right'])
};

const MenuItemTooltip = ({id, isRtl, children, className}) => (
    <ComingSoonTooltip
        className={classNames(styles.comingSoon, className)}
        isRtl={isRtl}
        place={isRtl ? 'left' : 'right'}
        tooltipClassName={styles.comingSoonTooltip}
        tooltipId={id}
    >
        {children}
    </ComingSoonTooltip>
);

MenuItemTooltip.propTypes = {
    children: PropTypes.node,
    className: PropTypes.string,
    id: PropTypes.string,
    isRtl: PropTypes.bool
};

const AboutButton = props => (
    <Button
        className={classNames(styles.menuBarItem, styles.hoverable)}
        iconClassName={styles.aboutIcon}
        iconSrc={aboutIcon}
        onClick={props.onClick}
    />
);

AboutButton.propTypes = {
    onClick: PropTypes.func.isRequired
};

class MenuBar extends React.Component {
    shouldComponentUpdate (nextProps, nextState) {
        return this.state.isOverflow !== nextState.isOverflow ||
            this.state.darkMode !== nextState.darkMode ||
            this.props.isShowingProject !== nextProps.isShowingProject ||
            this.props.isUpdating !== nextProps.isUpdating ||
            this.props.vm !== nextProps.vm ||
            this.props.isRealtimeMode !== nextProps.isRealtimeMode ||
            this.props.peripheralName !== nextProps.peripheralName ||
            this.props.stageSize !== nextProps.stageSize ||
            this.props.isToolboxUpdating !== nextProps.isToolboxUpdating ||
            this.props.locale !== nextProps.locale ||
            this.props.fileMenuOpen !== nextProps.fileMenuOpen ||
            this.props.editMenuOpen !== nextProps.editMenuOpen ||
            this.props.settingMenuOpen !== nextProps.settingMenuOpen ||
            this.props.languageMenuOpen !== nextProps.languageMenuOpen ||
            this.props.aboutMenuOpen !== nextProps.aboutMenuOpen ||
            this.props.accountMenuOpen !== nextProps.accountMenuOpen ||
            this.props.loginMenuOpen !== nextProps.loginMenuOpen ||
            this.props.isWaitingReconnect !== nextProps.isWaitingReconnect;
    }
    constructor (props) {
        super(props);
        bindAll(this, [
            'checkOverflow',
            'containerRef',
            'handleClickNew',
            'handleClickFile',
            'handleClickRemix',
            'handleClickLoadFromComputer',
            'handleClickOpenCommunity',
            'handleClickOpenWiki',
            'handleClickSave',
            'handleClickSaveAsCopy',
            'handleClickSeeCommunity',
            'handleClickShare',
            'handleKeyPress',
            'handleLanguageMouseUp',
            'handleRestoreOption',
            'getSaveToComputerHandler',
            'handleConnectionMouseUp',

            'handleSelectDeviceMouseUp',
            'handleScreenshot',
            'handleCheckUpdate',
            'handleClearCache',
            'handleTailSave',
            'handleWindowsResize',

            'handlePeripheralDisconnected',
            'handlePeripheralWaiting',
            'handlePeripheralReconnected',
            'handlePeripheralConnected',
            'checkConnection',
            'handleDarkModeToggle'
        ]);
        let initialDarkMode = localStorage.getItem('darkMode');
        if (initialDarkMode === null) {
            initialDarkMode = false;
            localStorage.setItem('darkMode', 'false');
        } else {
            initialDarkMode = initialDarkMode === 'true';
        }
        this.state = {
            isOverflow: false,
            darkMode: initialDarkMode
        };
    }
    componentDidMount () {
        document.addEventListener('keydown', this.handleKeyPress);
        this.injectBlocklyThemeStyles();
        if (this.state.darkMode) {
            document.documentElement.classList.add('dark-theme');
            this.injectDarkModeStyles();
        }
        const vm = this.props.vm;
        vm.on('PERIPHERAL_DISCONNECTED', this.handlePeripheralDisconnected);
        vm.on('PERIPHERAL_WAITING', this.handlePeripheralWaiting);
        vm.on('PERIPHERAL_RECONNECTED', this.handlePeripheralReconnected);
        vm.on('PERIPHERAL_CONNECTED', this.handlePeripheralConnected);
        vm.on('PERIPHERAL_CONNECTION_LOST_ERROR', this.handlePeripheralDisconnected);
        if (vm.runtime) {
            vm.runtime.on('PERIPHERAL_WAITING', this.handlePeripheralWaiting);
            vm.runtime.on('PERIPHERAL_RECONNECTED', this.handlePeripheralReconnected);
        }
        this._connectionCheckInterval = setInterval(() => this.checkConnection(), 3000);
        window.addEventListener('resize', this.handleWindowsResize);
    }
    componentDidUpdate (prevProps) {
        if (prevProps.isToolboxUpdating !== this.props.isToolboxUpdating && !this.state.isOverflow
        ) {
            this.checkOverflow();
        }
    }
    componentWillUnmount () {
        document.removeEventListener('keydown', this.handleKeyPress);
        const vm = this.props.vm;
        vm.removeListener('PERIPHERAL_DISCONNECTED', this.handlePeripheralDisconnected);
        vm.removeListener('PERIPHERAL_WAITING', this.handlePeripheralWaiting);
        vm.removeListener('PERIPHERAL_RECONNECTED', this.handlePeripheralReconnected);
        vm.removeListener('PERIPHERAL_CONNECTED', this.handlePeripheralConnected);
        vm.removeListener('PERIPHERAL_CONNECTION_LOST_ERROR', this.handlePeripheralDisconnected);
        if (vm.runtime) {
            vm.runtime.removeListener('PERIPHERAL_WAITING', this.handlePeripheralWaiting);
            vm.runtime.removeListener('PERIPHERAL_RECONNECTED', this.handlePeripheralReconnected);
        }
        if (this._connectionCheckInterval) {
            clearInterval(this._connectionCheckInterval);
        }
        window.removeEventListener('resize', this.handleWindowsResize);
    }
    handleWindowsResize () {
        this.setState({isOverflow: false});
        if (this.resizeTimerout) {
            clearTimeout(this.resizeTimerout);
        }
        // When you continue to drag and resize the window, the menu content is not hidden immediately,
        // but delayed for a period of time to prevent the menu content from flickering frequently.After
        // testing, a delay of 300ms seems to be the most comfortable.
        this.resizeTimerout = setTimeout(() => this.checkOverflow(), 300);
    }
    containerRef (el) {
        this.containerElement = el;
    }
    checkOverflow () {
        if (this.containerElement) {
            const container = this.containerElement;
            this.setState({isOverflow: container.scrollWidth > container.clientWidth});
        }
    }
    handleClickNew () {
        // if the project is dirty, and user owns the project, we will autosave.
        // but if they are not logged in and can't save, user should consider
        // downloading or logging in first.
        // Note that if user is logged in and editing someone else's project,
        // they'll lose their work.
        const readyToReplaceProject = this.props.confirmReadyToReplaceProject(
            this.props.intl.formatMessage(sharedMessages.replaceProjectWarning)
        );
        this.props.onRequestCloseFile();
        if (readyToReplaceProject) {
            this.props.onClickNew(this.props.canSave && this.props.canCreateNew);
        }
        this.props.onRequestCloseFile();
    }
    handleClickRemix () {
        this.props.onClickRemix();
        this.props.onRequestCloseFile();
    }
    handleClickFile (e) {
        if (this.props.fileMenuOpen) {
            // Menu is open - don't close from here.
            // Let the Menu's document listener (mouseup) or the MenuItem's onClick handle closing.
            // Don't stop propagation so the document listener can detect outside clicks.
        } else {
            e.nativeEvent.stopPropagation();
            this.props.onClickFile();
        }
    }
    handleClickSave () {
        this.props.onClickSave();
        this.props.onRequestCloseFile();
    }
    handleClickSaveAsCopy () {
        this.props.onClickSaveAsCopy();
        this.props.onRequestCloseFile();
    }
    handleClickLoadFromComputer () {
        this.props.onStartSelectingFileUpload();
        this.props.onRequestCloseFile();
    }
    handleClickSeeCommunity (waitForUpdate) {
        if (this.props.shouldSaveBeforeTransition()) {
            this.props.autoUpdateProject(); // save before transitioning to project page
            waitForUpdate(true); // queue the transition to project page
        } else {
            waitForUpdate(false); // immediately transition to project page
        }
    }
    handleClickShare (waitForUpdate) {
        if (!this.props.isShared) {
            if (this.props.canShare) { // save before transitioning to project page
                this.props.onShare();
            }
            if (this.props.canSave) { // save before transitioning to project page
                this.props.autoUpdateProject();
                waitForUpdate(true); // queue the transition to project page
            } else {
                waitForUpdate(false); // immediately transition to project page
            }
        }
    }
    handleRestoreOption (restoreFun) {
        return () => {
            restoreFun();
            this.props.onRequestCloseEdit();
        };
    }
    handleKeyPress (event) {
        const modifier = bowser.mac ? event.metaKey : event.ctrlKey;
        if (modifier && event.key === 's') {
            this.props.onClickSave();
            event.preventDefault();
        }
    }
    getSaveToComputerHandler (downloadProjectCallback) {
        return () => {
            this.props.onRequestCloseFile();
            downloadProjectCallback();
            if (this.props.onProjectTelemetryEvent) {
                const metadata = collectMetadata(this.props.vm, this.props.projectTitle, this.props.locale);
                this.props.onProjectTelemetryEvent('projectDidSave', metadata);
            }
            if (this.props.onShowSaveSuccessAlert) {
                this.props.onShowSaveSuccessAlert();
            }
        };
    }
    handleLanguageMouseUp (e) {
        if (!this.props.languageMenuOpen) {
            this.props.onClickLanguage(e);
        }
    }
    handleClickOpenCommunity () {
        window.open('https://stbacademy.net/');
    }
    handleClickOpenWiki () {
        window.open('https://www.stbacademy.net/');
    }
    restoreOptionMessage (deletedItem) {
        switch (deletedItem) {
        case 'Sprite':
            return (<FormattedMessage
                defaultMessage="Restore Sprite"
                description="Menu bar item for restoring the last deleted sprite."
                id="gui.menuBar.restoreSprite"
            />);
        case 'Sound':
            return (<FormattedMessage
                defaultMessage="Restore Sound"
                description="Menu bar item for restoring the last deleted sound."
                id="gui.menuBar.restoreSound"
            />);
        case 'Costume':
            return (<FormattedMessage
                defaultMessage="Restore Costume"
                description="Menu bar item for restoring the last deleted costume."
                id="gui.menuBar.restoreCostume"
            />);
        default: {
            return (<FormattedMessage
                defaultMessage="Restore"
                description="Menu bar item for restoring the last deleted item in its disabled state." /* eslint-disable-line max-len */
                id="gui.menuBar.restore"
            />);
        }
        }
    }
    handleConnectionMouseUp () {
        if (this.props.isWaitingReconnect) {
            if (this.props.peripheralName) {
                this.props.vm.disconnectPeripheral(this.props.deviceId);
            }
            this.props.onFullDisconnect();
        } else if (this.props.peripheralName) {
            this.props.vm.disconnectPeripheral(this.props.deviceId);
            this.props.onFullDisconnect();
        } else {
            this.props.onOpenDeviceLibrary();
        }
    }
    handlePeripheralDisconnected () {
        this.props.onDisconnect();
    }
    handlePeripheralWaiting () {
        this.props.onSetWaitingReconnect(true);
    }
    handlePeripheralReconnected () {
        this.props.onSetWaitingReconnect(false);
    }
    handlePeripheralConnected () {
        this.props.onSetWaitingReconnect(false);
    }
    checkConnection () {
        const deviceId = this.props.deviceId;
        if (!deviceId) return;
        if (!this.props.peripheralName) return;
        try {
            const isConnected = this.props.vm.runtime.getPeripheralIsConnected(deviceId);
            if (!isConnected && !this.props.isWaitingReconnect) {
                this.props.onSetWaitingReconnect(true);
            } else if (isConnected && this.props.isWaitingReconnect) {
                this.props.onSetWaitingReconnect(false);
            }
        } catch (e) {
            // ignore
        }
    }
    handleSelectDeviceMouseUp () {
        const blocklyBlockCanvas = document.querySelector('.blocklyWorkspace .blocklyBlockCanvas');
        if (blocklyBlockCanvas.childNodes.length === 0) {
            this.props.onOpenDeviceLibrary();
        } else {
            this.props.onWorkspaceIsNotEmpty();
        }
    }
    handleUploadFirmware () {
        if (this.props.deviceId) {
            this.props.vm.runtime.setRealtimeMode(false);
            this.props.vm.uploadFirmwareToPeripheral(this.props.deviceId);
            this.props.onSetRealtimeConnection(false);
            this.props.onOpenUploadProgress();
        } else {
            this.props.onNoPeripheralIsConnected();
        }
    }
    handleScreenshot () {
        const blocklyBlockCanvas = document.querySelector('.blocklyWorkspace .blocklyBlockCanvas');
        if (blocklyBlockCanvas.childNodes.length === 0) {
            this.props.onWorkspaceIsEmpty();
        } else {
            const transform = blocklyBlockCanvas.getAttribute('transform');
            const scale = parseFloat(transform.substring(transform.indexOf('scale') + 6, transform.length - 1));
            const data = new Date();

            saveSvgAsPng.saveSvgAsPng(blocklyBlockCanvas, `${this.props.projectTitle}-${data.getTime()}.png`, {
                left: blocklyBlockCanvas.getBBox().x * scale,
                top: blocklyBlockCanvas.getBBox().y * scale,
                height: blocklyBlockCanvas.getBBox().height * scale,
                width: blocklyBlockCanvas.getBBox().width * scale,
                scale: 2 / scale,
                encoderOptions: 1
            });
        }
    }
    handleCheckUpdate () {
        this.props.onSetUpdate({phase: UPDATE_MODAL_STATE.checkingApplication});
        this.props.onClickCheckUpdate();
    }
    handleClearCache () {
        const readyClearCache = this.props.confirmClearCache(
            this.props.intl.formatMessage(sharedMessages.clearCacheWarning)
        );
        if (readyClearCache) {
            this.props.onClickClearCache();
        }
    }
    handleDarkModeToggle () {
        const newDarkMode = !this.state.darkMode;
        this.setState({darkMode: newDarkMode});
        localStorage.setItem('darkMode', newDarkMode);
        if (newDarkMode) {
            document.documentElement.classList.add('dark-theme');
            this.injectDarkModeStyles();
        } else {
            document.documentElement.classList.remove('dark-theme');
            this.removeDarkModeStyles();
        }
    }
    injectBlocklyThemeStyles () {
        if (document.getElementById('blockly-theme-colours')) return;
        const style = document.createElement('style');
        style.id = 'blockly-theme-colours';
        style.textContent = BLOCKLY_THEME_CSS;
        document.head.appendChild(style);
    }
    injectDarkModeStyles () {
        if (document.getElementById('dark-mode-overrides')) return;
        const style = document.createElement('style');
        style.id = 'dark-mode-overrides';
        style.textContent = DARK_MODE_CSS;
        document.head.appendChild(style);
    }
    removeDarkModeStyles () {
        const style = document.getElementById('dark-mode-overrides');
        if (style) style.remove();
    }
    handleTailSave (downloadProjectCallback) {
        // Try to silently overwrite the existing file (Save behavior).
        // If no previous path exists or the direct save fails, falls back to Save As dialog.
        const doSaveAs = () => {
            this.getSaveToComputerHandler(downloadProjectCallback)();
        };
        if (!ipcRenderer) {
            doSaveAs();
            return;
        }
        ipcRenderer.invoke('get-last-project-path').then(lastPath => {
            if (!lastPath) {
                doSaveAs();
                return;
            }
            this.props.vm.saveProjectSb3().then(blob => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const arrayBuffer = reader.result;
                    ipcRenderer.invoke('save-project-direct', {
                        path: lastPath,
                        data: arrayBuffer
                    }).then(result => {
                        if (result && result.success) {
                            // The main process sends 'setTitleFromSave' to update the title
                            if (this.props.onProjectTelemetryEvent) {
                                const metadata = collectMetadata(
                                    this.props.vm, this.props.projectTitle, this.props.locale
                                );
                                this.props.onProjectTelemetryEvent('projectDidSave', metadata);
                            }
                            if (this.props.onShowSaveSuccessAlert) {
                                this.props.onShowSaveSuccessAlert();
                            }
                            return;
                        }
                        doSaveAs();
                    }).catch(() => doSaveAs());
                };
                reader.onerror = () => doSaveAs();
                reader.readAsArrayBuffer(blob);
            }).catch(() => doSaveAs());
        }).catch(() => doSaveAs());
    }
    buildAboutMenu (onClickAbout) {
        if (!onClickAbout) {
            // hide the button
            return null;
        }
        if (typeof onClickAbout === 'function') {
            // make a button which calls a function
            return <AboutButton onClick={onClickAbout} />;
        }
        // assume it's an array of objects
        // each item must have a 'title' FormattedMessage and a 'handleClick' function
        // generate a menu with items for each object in the array
        return (
            onClickAbout.map(itemProps => (
                <MenuItem
                    key={itemProps.title}
                    isRtl={this.props.isRtl}
                    onClick={this.wrapAboutMenuCallback(itemProps.onClick)}
                >
                    {itemProps.title}
                </MenuItem>
            ))
        );
    }
    wrapAboutMenuCallback (callback) {
        return () => {
            callback();
            this.props.onRequestCloseAbout();
        };
    }
    render () {
        const saveNowMessage = (
            <FormattedMessage
                defaultMessage="Save now"
                description="Menu bar item for saving now"
                id="gui.menuBar.saveNow"
            />
        );
        const createCopyMessage = (
            <FormattedMessage
                defaultMessage="Save as a copy"
                description="Menu bar item for saving as a copy"
                id="gui.menuBar.saveAsCopy"
            />
        );
        const newProjectMessage = (
            <FormattedMessage
                defaultMessage="New"
                description="Menu bar item for creating a new project"
                id="gui.menuBar.new"
            />
        );
        const checkUpdate = (
            <FormattedMessage
                defaultMessage="Check update"
                description="Menu bar item for check update"
                id="gui.menuBar.checkUpdate"
            />
        );
        const installDriver = (
            <FormattedMessage
                defaultMessage="Install driver"
                description="Menu bar item for install drivers"
                id="gui.menuBar.installDriver"
            />
        );
        const clearCache = (
            <FormattedMessage
                defaultMessage="Clear cache and restart"
                description="Menu bar item for clear cache and restart"
                id="gui.menuBar.clearCacheAndRestart"
            />
        );

        // Show the About button only if we have a handler for it (like in the desktop app)
        const aboutButton = this.buildAboutMenu(this.props.onClickAbout);
        return (
            <Box
                className={classNames(
                    this.props.className,
                    styles.menuBar
                )}
                componentRef={this.containerRef}
            >
                <div className={styles.mainMenu}>
                    {(this.props.canManageFiles) && (
                        <div
                            className={classNames(styles.menuBarItem, styles.hoverable, {
                                [styles.active]: this.props.fileMenuOpen
                            })}
                            onMouseUp={this.handleClickFile}
                        >
                            <img
                                className={styles.fileIcon}
                                src={fileIcon}
                            />
                            <MenuBarMenu
                                className={classNames(styles.menuBarMenu)}
                                open={this.props.fileMenuOpen}
                                place={this.props.isRtl ? 'left' : 'right'}
                                onRequestClose={this.props.onRequestCloseFile}
                            >
                                <MenuSection>
                                    <MenuItem
                                        isRtl={this.props.isRtl}
                                        onClick={this.handleClickNew}
                                    >
                                        {newProjectMessage}
                                    </MenuItem>
                                </MenuSection>
                                {/* Eliminamos Guardar en Servidor para evitar confusiones */}
                                <MenuSection>
                                    <MenuItem
                                        onClick={this.handleClickLoadFromComputer}
                                    >
                                        <FormattedMessage
                                            defaultMessage="Load from your computer"
                                            description="Title for uploading a project from your computer"
                                            id="gui.sharedMessages.loadFromComputerTitle"
                                        />
                                    </MenuItem>
                                    <SB3Downloader>{(className, downloadProjectCallback) => (
                                        <MenuItem
                                            className={className}
                                            onClick={this.getSaveToComputerHandler(downloadProjectCallback)}
                                        >
                                            <FormattedMessage
                                                defaultMessage="Save to your computer"
                                                description="Menu bar item for downloading a project to your computer" // eslint-disable-line max-len
                                                id="gui.menuBar.downloadToComputer"
                                            />
                                        </MenuItem>
                                    )}</SB3Downloader>
                                </MenuSection>
                            </MenuBarMenu>
                        </div>
                    )}
                    <Divider className={classNames(styles.divider)} />
                    <div
                        className={classNames(styles.menuBarItem, styles.hoverable)}
                        onMouseUp={this.handleSelectDeviceMouseUp}
                    >
                        <img
                            className={styles.deviceIcon}
                            src={deviceIcon}
                        />
                        {
                            this.props.deviceName ? (
                                <span className={styles.deviceNameWrapper}>
                                    {this.props.deviceName}
                                    {this.props.deviceId === 'stbBoardV2' && (
                                        <div
                                            className={styles.pinoutBadge}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                window.dispatchEvent(new CustomEvent('show-stbboard-pinout'));
                                            }}
                                            title="Ver mapa de pines interactivo de STBoard V2"
                                        >
                                            <svg viewBox="0 0 24 24" className={styles.pinoutBadgeSvg} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                                <circle cx="12" cy="12" r="10"></circle>
                                                <line x1="12" y1="16" x2="12" y2="12"></line>
                                                <line x1="12" y1="8" x2="12.01" y2="8"></line>
                                            </svg>
                                            <span>Pinout</span>
                                        </div>
                                    )}
                                </span>
                            ) : (
                                <FormattedMessage
                                    defaultMessage="No device selected"
                                    description="Text for menubar no device select button"
                                    id="gui.menuBar.noDeviceSelected"
                                />
                            )}
                    </div>
                    <Divider className={classNames(styles.divider)} />
                    <div
                        className={classNames(styles.menuBarItem, styles.hoverable)}
                        onMouseUp={this.handleConnectionMouseUp}
                    >
                        {this.props.isWaitingReconnect && this.props.peripheralName ? (
                            <img
                                className={styles.waitingIcon}
                                src={connectedIcon}
                            />
                        ) : this.props.peripheralName ? (
                            <img
                                className={styles.connectedIcon}
                                src={connectedIcon}
                            />
                        ) : (
                            <img
                                className={styles.unconnectedIcon}
                                src={disconnectedIcon}
                            />
                        )}
                    </div>
                    <Divider className={classNames(styles.divider)} />
                </div>
                {this.state.isOverflow ? null :
                    (<div className={styles.fileMenu}>
                        {this.props.canEditTitle ? (
                            <div className={classNames(styles.menuBarItem, styles.growable)}>
                                <MenuBarItemTooltip
                                    enable
                                    id="title-field"
                                >
                                    <ProjectTitleInput
                                        className={classNames(styles.titleFieldGrowable)}
                                    />
                                </MenuBarItemTooltip>
                            </div>
                        ) : ((this.props.authorUsername && this.props.authorUsername !== this.props.username) ? (
                            <AuthorInfo
                                className={styles.authorInfo}
                                imageUrl={this.props.authorThumbnailUrl}
                                projectTitle={this.props.projectTitle}
                                userId={this.props.authorId}
                                username={this.props.authorUsername}
                            />
                        ) : null)}
                        {(this.props.canManageFiles) && (
                            <div className={styles.saveButtonStack}>
                                <div
                                    className={classNames(styles.menuBarItem, styles.hoverable, styles.inlineFileBtn)}
                                    onClick={this.props.onStartSelectingFileUpload}
                                    title="Cargar Proyecto de tu PC"
                                >
                                    <img
                                        className={classNames(styles.fileIcon, styles.menuBarItemIconWhite)}
                                        src={fileIcon}
                                    />
                                    <span style={{fontWeight: 'bold', marginLeft: '5px', color: '#fff', fontSize: '12px'}}>Cargar .sb3</span>
                                </div>
                                <SB3Downloader>{(className, downloadProjectCallback) => (
                                    <div
                                        className={classNames(styles.menuBarItem, styles.hoverable, styles.inlineSaveBtn)}
                                        onClick={this.getSaveToComputerHandler(downloadProjectCallback)}
                                        title="Descargar Proyecto a tu PC"
                                    >
                                        <img
                                            className={classNames(styles.saveIcon, styles.menuBarItemIconWhiteSmall)}
                                            src={saveIcon}
                                        />
                                        <span className={styles.verticalAlignMiddle}>Descargar .sb3</span>
                                    </div>
                                )}</SB3Downloader>
                            </div>
                        )}
                    </div>)}
                <div className={styles.tailMenu}>
                    <SB3Downloader>{(className, downloadProjectCallback) => (
                        <div
                            aria-label="Guardar proyecto"
                            className={classNames(styles.menuBarItem, styles.hoverable, className)}
                            onClick={() => this.handleTailSave(downloadProjectCallback)}
                            title="Guardar proyecto en tu computadora"
                        >
                            <img
                                className={classNames(styles.saveIcon, styles.tailSaveIcon)}
                                src={saveIcon}
                            />
                        </div>
                    )}</SB3Downloader>
                    <Divider className={classNames(styles.divider)} />
                    <div
                        className={classNames(styles.menuBarItem, styles.hoverable)}
                        onMouseUp={this.handleScreenshot}
                    >
                        <img
                            alt="Screenshot"
                            className={classNames(styles.screenShotLogo)}
                            draggable={false}
                            src={screenshotIcon}
                        />
                    </div>
                    <Divider className={classNames(styles.divider)} />
                    {isScratchDesktop() ? (
                        <div
                            className={classNames(styles.menuBarItem, styles.hoverable, {
                                [styles.active]: this.props.settingMenuOpen
                            })}
                            onMouseUp={this.props.onClickSetting}
                        >
                            <img
                                className={styles.settingIcon}
                                src={settingIcon}
                            />
                            <MenuBarMenu
                                className={classNames(styles.menuBarMenu)}
                                open={this.props.settingMenuOpen}
                                place={this.props.isRtl ? 'right' : 'left'}
                                onRequestClose={this.props.onRequestCloseSetting}
                            >
                                <MenuSection>
                                    <MenuItem
                                        isRtl={this.props.isRtl}
                                        onClick={this.handleCheckUpdate}
                                    >
                                        {checkUpdate}
                                    </MenuItem>
                                    <MenuItem
                                        isRtl={this.props.isRtl}
                                        onClick={this.handleClearCache}
                                    >
                                        {clearCache}
                                    </MenuItem>
                                </MenuSection>
                                <MenuSection>
                                    <MenuItem
                                        isRtl={this.props.isRtl}
                                        onClick={this.props.onClickInstallDriver}
                                    >
                                        {installDriver}
                                    </MenuItem>
                                </MenuSection>
                                <MenuSection>
                                    <MenuItem isRtl={this.props.isRtl}>
                                        <div
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                width: '100%',
                                                gap: '12px'
                                            }}
                                        >
                                            <span style={{fontSize: '0.85rem', whiteSpace: 'nowrap'}}>
                                                Modo Oscuro
                                            </span>
                                            <Switch
                                                onChange={this.handleDarkModeToggle}
                                                checked={this.state.darkMode}
                                                onColor="#4fc3a1"
                                                offColor="#888"
                                                uncheckedIcon={false}
                                                checkedIcon={false}
                                                height={20}
                                                width={40}
                                            />
                                        </div>
                                    </MenuItem>
                                </MenuSection>
                                <MenuSection>
                                    {typeof this.props.onClickAbout === 'object' ? aboutButton : null}
                                </MenuSection>
                            </MenuBarMenu>
                        </div>
                    ) : null}
                </div>
                { (typeof this.props.onClickAbout === 'function') ? aboutButton : null}
            </Box>
        );
    }
}

MenuBar.propTypes = {
    aboutMenuOpen: PropTypes.bool,
    accountMenuOpen: PropTypes.bool,
    authorId: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]),
    authorThumbnailUrl: PropTypes.string,
    authorUsername: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]),
    autoUpdateProject: PropTypes.func,
    canChangeLanguage: PropTypes.bool,
    canCreateCopy: PropTypes.bool,
    canCreateNew: PropTypes.bool,
    canEditTitle: PropTypes.bool,
    canManageFiles: PropTypes.bool,
    canRemix: PropTypes.bool,
    canSave: PropTypes.bool,
    canShare: PropTypes.bool,
    className: PropTypes.string,
    confirmReadyToReplaceProject: PropTypes.func,
    confirmClearCache: PropTypes.func,
    editMenuOpen: PropTypes.bool,
    enableCommunity: PropTypes.bool,
    fileMenuOpen: PropTypes.bool,
    settingMenuOpen: PropTypes.bool,
    intl: intlShape,
    isUpdating: PropTypes.bool,
    isRealtimeMode: PropTypes.bool.isRequired,
    isRtl: PropTypes.bool,
    isShared: PropTypes.bool,
    isShowingProject: PropTypes.bool,
    isSupportSwitchMode: PropTypes.bool,
    isToolboxUpdating: PropTypes.bool.isRequired,
    languageMenuOpen: PropTypes.bool,
    locale: PropTypes.string.isRequired,
    loginMenuOpen: PropTypes.bool,
    logo: PropTypes.string,
    logoSmall: PropTypes.string,
    onClickAbout: PropTypes.oneOfType([
        PropTypes.func, // button mode: call this callback when the About button is clicked
        PropTypes.arrayOf( // menu mode: list of items in the About menu
            PropTypes.shape({
                title: PropTypes.node, // text or element for the menu item
                onClick: PropTypes.func // call this callback when the menu item is clicked
            })
        )
    ]),
    onClickAccount: PropTypes.func,
    onClickEdit: PropTypes.func,
    onClickFile: PropTypes.func,
    onClickSetting: PropTypes.func,
    onClickLanguage: PropTypes.func,
    onClickLogin: PropTypes.func,
    onClickLogo: PropTypes.func,
    onClickNew: PropTypes.func,
    onClickRemix: PropTypes.func,
    onClickSave: PropTypes.func,
    onClickSaveAsCopy: PropTypes.func,
    onClickCheckUpdate: PropTypes.func,
    onClickClearCache: PropTypes.func,
    onClickInstallDriver: PropTypes.func,
    onLogOut: PropTypes.func,
    onNoPeripheralIsConnected: PropTypes.func.isRequired,
    onOpenRegistration: PropTypes.func,
    onOpenTipLibrary: PropTypes.func,
    onProjectTelemetryEvent: PropTypes.func,
    onRequestOpenAbout: PropTypes.func,
    onRequestCloseAbout: PropTypes.func,
    onRequestCloseAccount: PropTypes.func,
    onRequestCloseEdit: PropTypes.func,
    onRequestCloseFile: PropTypes.func,
    onRequestCloseSetting: PropTypes.func,
    onRequestCloseLanguage: PropTypes.func,
    onRequestCloseLogin: PropTypes.func,
    onSeeCommunity: PropTypes.func,
    onShare: PropTypes.func,
    onStartSelectingFileUpload: PropTypes.func,
    onToggleLoginOpen: PropTypes.func,
    projectTitle: PropTypes.string,
    realtimeConnection: PropTypes.bool.isRequired,
    renderLogin: PropTypes.func,
    sessionExists: PropTypes.bool,
    shouldSaveBeforeTransition: PropTypes.func,
    showComingSoon: PropTypes.bool,
    userOwnsProject: PropTypes.bool,
    username: PropTypes.string,
    stageSizeMode: PropTypes.oneOf(Object.keys(STAGE_SIZE_MODES)),
    vm: PropTypes.instanceOf(VM).isRequired,
    onSetUploadMode: PropTypes.func,
    onSetRealtimeConnection: PropTypes.func.isRequired,
    onSetRealtimeMode: PropTypes.func,
    onSetUpdate: PropTypes.func.isRequired,
    onOpenConnectionModal: PropTypes.func,
    onOpenUploadProgress: PropTypes.func,
    peripheralName: PropTypes.string,
    onDisconnect: PropTypes.func.isRequired,
    onWorkspaceIsEmpty: PropTypes.func.isRequired,
    onWorkspaceIsNotEmpty: PropTypes.func.isRequired,
    onOpenDeviceLibrary: PropTypes.func,
    onSetStageLarge: PropTypes.func.isRequired,
    deviceId: PropTypes.string,
    deviceName: PropTypes.string,
    onDeviceIsEmpty: PropTypes.func,
    onShowSaveSuccessAlert: PropTypes.func
};

MenuBar.defaultProps = {
    logo: stblockLogo,
    logoSmall: stblockLogoSmall,
    onShare: () => {}
};

const mapStateToProps = (state, ownProps) => {
    const loadingState = state.scratchGui.projectState.loadingState;
    const user = state.session && state.session.session && state.session.session.user;
    return {
        aboutMenuOpen: aboutMenuOpen(state),
        accountMenuOpen: accountMenuOpen(state),
        fileMenuOpen: fileMenuOpen(state),
        settingMenuOpen: settingMenuOpen(state),
        editMenuOpen: editMenuOpen(state),
        isUpdating: getIsUpdating(loadingState),
        isRealtimeMode: state.scratchGui.programMode.isRealtimeMode,
        isRtl: state.locales.isRtl,
        isShowingProject: getIsShowingProject(loadingState),
        isSupportSwitchMode: state.scratchGui.programMode.isSupportSwitchMode,
        isToolboxUpdating: state.scratchGui.toolbox.isToolboxUpdating,
        languageMenuOpen: languageMenuOpen(state),
        locale: state.locales.locale,
        loginMenuOpen: loginMenuOpen(state),
        projectTitle: state.scratchGui.projectTitle,
        realtimeConnection: state.scratchGui.connectionModal.realtimeConnection,
        sessionExists: state.session && typeof state.session.session !== 'undefined',
        username: user ? user.username : null,
        userOwnsProject: ownProps.authorUsername && user &&
            (ownProps.authorUsername === user.username),
        stageSizeMode: state.scratchGui.stageSize.stageSize,
        vm: state.scratchGui.vm,
        peripheralName: state.scratchGui.connectionModal.peripheralName,
        isWaitingReconnect: state.scratchGui.connectionModal.isWaitingReconnect,
        deviceId: state.scratchGui.device.deviceId,
        deviceName: state.scratchGui.device.deviceName
    };
};

const mapDispatchToProps = dispatch => ({
    autoUpdateProject: () => dispatch(autoUpdateProject()),
    onOpenTipLibrary: () => dispatch(openTipsLibrary()),
    onClickAccount: () => dispatch(openAccountMenu()),
    onRequestCloseAccount: () => dispatch(closeAccountMenu()),
    onClickFile: () => dispatch(openFileMenu()),
    onRequestCloseFile: () => dispatch(closeFileMenu()),
    onClickSetting: () => dispatch(openSettingMenu()),
    onRequestCloseSetting: () => dispatch(closeSettingMenu()),
    onClickEdit: () => dispatch(openEditMenu()),
    onRequestCloseEdit: () => dispatch(closeEditMenu()),
    onClickLanguage: () => dispatch(openLanguageMenu()),
    onRequestCloseLanguage: () => dispatch(closeLanguageMenu()),
    onClickLogin: () => dispatch(openLoginMenu()),
    onRequestCloseLogin: () => dispatch(closeLoginMenu()),
    onRequestOpenAbout: () => dispatch(openAboutMenu()),
    onRequestCloseAbout: () => dispatch(closeAboutMenu()),
    onClickNew: needSave => dispatch(requestNewProject(needSave)),
    onClickRemix: () => dispatch(remixProject()),
    onClickSave: () => dispatch(manualUpdateProject()),
    onClickSaveAsCopy: () => dispatch(saveProjectAsCopy()),
    onSeeCommunity: () => dispatch(setPlayer(true)),
    onSetUploadMode: () => {
        dispatch(setUploadMode());
        dispatch(setRealtimeConnection(false));
    },
    onSetRealtimeConnection: state => dispatch(setRealtimeConnection(state)),
    onSetRealtimeMode: () => dispatch(setRealtimeMode()),
    onSetStageLarge: () => dispatch(setStageSize(STAGE_SIZE_MODES.large)),
    onOpenConnectionModal: () => dispatch(openConnectionModal()),
    onOpenUploadProgress: () => dispatch(openUploadProgress()),
    onDisconnect: () => {
        dispatch(setRealtimeConnection(false));
        dispatch(setWaitingReconnect(true));
    },
    onFullDisconnect: () => {
        dispatch(clearConnectionModalPeripheralName());
        dispatch(setRealtimeConnection(false));
        dispatch(setWaitingReconnect(false));
    },
    onSetUpdate: message => {
        dispatch(setUpdate(message));
        dispatch(openUpdateModal());
    },
    onSetWaitingReconnect: isWaiting => dispatch(setWaitingReconnect(isWaiting)),
    onNoPeripheralIsConnected: () => showAlertWithTimeout(dispatch, 'connectAPeripheralFirst'),
    onWorkspaceIsEmpty: () => showAlertWithTimeout(dispatch, 'workspaceIsEmpty'),
    onWorkspaceIsNotEmpty: () => showAlertWithTimeout(dispatch, 'workspaceIsNotEmpty'),
    onOpenDeviceLibrary: () => dispatch(openDeviceLibrary()),
    onDeviceIsEmpty: () => showAlertWithTimeout(dispatch, 'selectADeviceFirst'),
    onShowSaveSuccessAlert: () => showAlertWithTimeout(dispatch, 'saveSuccess')
});

export default compose(
    injectIntl,
    MenuBarHOC,
    connect(
        mapStateToProps,
        mapDispatchToProps
    )
)(MenuBar);
