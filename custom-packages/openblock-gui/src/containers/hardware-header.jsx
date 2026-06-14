import PropTypes from 'prop-types';
import React from 'react';
import bindAll from 'lodash.bindall';

import {connect} from 'react-redux';
import {compose} from 'redux';
import {injectIntl} from 'react-intl';

import VM from 'openblock-vm';

import {setStageSize} from '../reducers/stage-size';
import {STAGE_SIZE_MODES, STAGE_DISPLAY_SIZES} from '../lib/layout-constants';
import {openUploadProgress} from '../reducers/modals';
import {showAlertWithTimeout} from '../reducers/alerts';

import HardwareHeaderComponent from '../components/hardware-header/hardware-header.jsx';

class HardwareHeader extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleUpload',
            'handleSimulate'
        ]);
    }

    async handleUpload () {
        if (this.props.isWaitingReconnect) {
            this.props.onWaitingConnection();
            return;
        }
        if (!this.props.peripheralName) {
            this.props.onNoPeripheralIsConnected();
            return;
        }
        const blocklyBlockCanvas = document.querySelector('.blocklyWorkspace .blocklyBlockCanvas');
        if (!blocklyBlockCanvas || blocklyBlockCanvas.childNodes.length === 0) {
            this.props.onWorkspaceIsEmpty();
            return;
        }
        this.props.vm.runtime.setRealtimeMode(false);
        let code = this.props.codeEditorValue;
        if (!code || code === 'undefined') {
            try {
                const workspace = window.ScratchBlocks.getMainWorkspace();
                code = window.ScratchBlocks.Python.workspaceToCode(workspace);
            } catch (e) {
                code = 'Error generating code: ' + e.message;
            }
        }
        this.props.onOpenUploadProgress();
        try {
            await this.props.vm.uploadToPeripheral(this.props.deviceId, code);
        } catch (e) {
            this.props.onUploadError();
        }
    }

    handleSimulate () {
        const blocklyBlockCanvas = document.querySelector('.blocklyWorkspace .blocklyBlockCanvas');
        if (blocklyBlockCanvas && blocklyBlockCanvas.childNodes.length === 0) {
            this.props.onWorkspaceIsEmpty();
            return;
        }

        const deviceId = this.props.deviceId;
        const code = this.props.codeEditorValue;

        const compatMap = {
            'arduinoUno': 'arduino-uno',
            'arduinoNano': 'arduino-nano',
            'arduinoMega2560': 'arduino-mega',
            'arduinoMega': 'arduino-mega',
            'esp32': 'esp32',
            'stbBoardV2': 'arduino-mega',
            'stbBoardV2_mega': 'arduino-mega'
        };

        const velxioBoardId = compatMap[deviceId] || deviceId;

        const iframe = document.querySelector('iframe[title="Velxio Simulator"]');
        if (iframe && iframe.contentWindow) {
            iframe.contentWindow.postMessage({
                action: 'SIMULATE',
                code: code,
                boardId: velxioBoardId
            }, '*');
        } else {
            alert('Por favor, abre el Simulador Velxio primero.');
        }
    }

    render () {
        return (
            <HardwareHeaderComponent
                intl={this.props.intl}
                onUpload={this.handleUpload}
                onSimulate={this.handleSimulate}
                onSetStageLarge={this.props.onSetStageLarge}
                onSetStageSmall={this.props.onSetStageSmall}
                onSetStageHide={this.props.onSetStageHide}
                stageSize={this.props.stageSize}
            />
        );
    }
}

HardwareHeader.propTypes = {
    codeEditorValue: PropTypes.string,
    deviceId: PropTypes.string,
    onNoPeripheralIsConnected: PropTypes.func.isRequired,
    onOpenUploadProgress: PropTypes.func,
    onUploadError: PropTypes.func.isRequired,
    onWorkspaceIsEmpty: PropTypes.func.isRequired,
    peripheralName: PropTypes.string,
    isWaitingReconnect: PropTypes.bool,
    stageSize: PropTypes.oneOf(Object.keys(STAGE_DISPLAY_SIZES)).isRequired,
    vm: PropTypes.instanceOf(VM).isRequired
};

const mapStateToProps = state => ({
    codeEditorValue: state.scratchGui.code.codeEditorValue,
    deviceId: state.scratchGui.device.deviceId,
    deviceType: state.scratchGui.device.deviceType,
    peripheralName: state.scratchGui.connectionModal.peripheralName,
    isWaitingReconnect: state.scratchGui.connectionModal.isWaitingReconnect
});

const mapDispatchToProps = dispatch => ({
    onNoPeripheralIsConnected: () => showAlertWithTimeout(dispatch, 'connectAPeripheralFirst'),
    onWaitingConnection: () => showAlertWithTimeout(dispatch, 'waitingConnection'),
    onSetStageLarge: () => dispatch(setStageSize(STAGE_SIZE_MODES.large)),
    onSetStageSmall: () => dispatch(setStageSize(STAGE_SIZE_MODES.small)),
    onSetStageHide: () => dispatch(setStageSize(STAGE_SIZE_MODES.hide)),
    onOpenUploadProgress: () => dispatch(openUploadProgress()),
    onUploadError: () => showAlertWithTimeout(dispatch, 'uploadError'),
    onWorkspaceIsEmpty: () => showAlertWithTimeout(dispatch, 'workspaceIsEmpty')
});

export default compose(
    injectIntl,
    connect(
        mapStateToProps,
        mapDispatchToProps
    )
)(HardwareHeader);
