# Session Summary — 5 Jun 2026

## Changes Made

### Blocks workspace (openblock-gui)
- `src/containers/blocks.jsx`: Moved `searchBarHeight_` assignment to `Flyout.prototype.init` before `inject()`. Wrapped `_showStrictCategory` in try-catch + setTimeout(0) to prevent ErrorBoundary flashes.
- `src/lib/blocks.js`: Removed `onBlocksReady` callback.
- `src/components/blocks/blocks.css`: Added `scrollbar-width: none` and `::-webkit-scrollbar { display: none }` for `.scratchCategoryMenu`.
- `src/components/blocks/StrictFlyout.jsx`: Added `import React from 'react'` (fixed ReferenceError).

### GUI (openblock-gui)
- `src/components/gui/gui.jsx`: Removed `blocksReady` state and `onBlocksReady` prop; Loader now renders unconditionally with a 4s timeout.
- `src/components/gui/gui.css`: Added `scrollbar-width: none` to `.flex-wrapper`.

### Search bar — rewritten via XML toolbox (openblock-gui)
- `src/containers/blocks.jsx`: Removed `_injectFlyoutSearchBar`, `_buildSearchContents`, old `handleSearchChange`/`handleSearchClear`. Added `_filterToolboxForSearch(query)` that parses `this.props.toolboxXML` with DOMParser, filters `<block>` elements by type against BLOCK_SEARCH_DATA / BLOCK_SEARCH_KEYWORDS, builds a new XML with a single `<category name="Resultados">`, and injects it via `workspace.updateToolbox(newXml)`. Empty query restores original toolbox via `workspace.updateToolbox(this.props.toolboxXML)`. Search input is rendered directly in the React tree (no DOM injection).
- `src/components/blocks/blocks.css`: Removed all `.flyoutSearchContainer`, `.flyoutSearchInput`, `.flyoutSearchClearBtn`, `.flyoutSearchTarget` CSS.

### Disconnection handling (openblock-gui)
- `src/components/menu-bar/menu-bar.jsx` (`onDisconnect`): Now only sets `realtimeConnection=false` and `isWaitingReconnect=true` — no longer clears `peripheralName` so the app waits for reconnection.
- `src/containers/hardware-header.jsx` (`handleUpload`): Now checks `vm.runtime.getPeripheralIsConnected(deviceId)` in addition to `peripheralName`. If the peripheral is not physically connected, shows "dispositivo no conectado" alert and does NOT open the compiler.

### Backend (velxio-backend)
- `app/api/routes/auth.py`: `/api/auth/me` returns `200 null` instead of 401.
- `app/main.py`: Added static mount `/boards` for SVG board images.
