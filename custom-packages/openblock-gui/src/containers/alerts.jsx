import React from 'react';
import PropTypes from 'prop-types';
import {connect} from 'react-redux';
import VM from 'openblock-vm';

import {
    closeAlert,
    closeAlertWithId,
    filterPopupAlerts
} from '../reducers/alerts';

import AlertsComponent from '../components/alerts/alerts.jsx';

class Alerts extends React.Component {
    constructor (props) {
        super(props);
        this.timers = new Map();
    }
    componentDidUpdate (prevProps) {
        const {alertsList, onCloseAlertWithId, onCloseAlert} = this.props;
        const prevIds = new Set(prevProps.alertsList.map(a => a.alertId || a.extensionId));
        for (let i = 0; i < alertsList.length; i++) {
            const alert = alertsList[i];
            const id = alert.alertId || alert.extensionId;
            if (!id) continue;
            if (!prevIds.has(id) && !this.timers.has(id)) {
                const timer = setTimeout(() => {
                    onCloseAlertWithId(alert.alertId || alert.extensionId);
                    this.timers.delete(id);
                }, 5000);
                this.timers.set(id, timer);
            }
        }
    }
    componentWillUnmount () {
        for (const timer of this.timers.values()) {
            clearTimeout(timer);
        }
        this.timers.clear();
    }
    render () {
        const {alertsList, className, onCloseAlert, vm} = this.props;
        return (
            <AlertsComponent
                alertsList={filterPopupAlerts(alertsList)}
                className={className}
                onCloseAlert={onCloseAlert}
                vm={vm}
            />
        );
    }
}

Alerts.propTypes = {
    alertsList: PropTypes.arrayOf(PropTypes.object),
    className: PropTypes.string,
    onCloseAlert: PropTypes.func,
    onCloseAlertWithId: PropTypes.func,
    vm: PropTypes.instanceOf(VM).isRequired
};

const mapStateToProps = state => ({
    alertsList: state.scratchGui.alerts.alertsList
});

const mapDispatchToProps = dispatch => ({
    onCloseAlert: index => dispatch(closeAlert(index)),
    onCloseAlertWithId: alertId => dispatch(closeAlertWithId(alertId))
});

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(Alerts);
