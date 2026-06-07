import React from 'react';
import ReactDOM from 'react-dom';

const StrictFlyout = ({
    searchQuery, onSearchChange, onSearchClear, flyoutSearchTarget
}) => {
    if (!flyoutSearchTarget) return null;

    return ReactDOM.createPortal(
        <>
            <input
                type="text"
                className="flyoutSearchInput"
                placeholder="Buscar bloques..."
                value={searchQuery}
                onChange={onSearchChange}
            />
            {searchQuery && (
                <span
                    className="flyoutSearchClearBtn"
                    onClick={onSearchClear}
                    role="button"
                    tabIndex={0}
                >
                    ✕
                </span>
            )}
        </>,
        flyoutSearchTarget
    );
};

export default StrictFlyout;
