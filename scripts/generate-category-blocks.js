/**
 * Generate replacement blocks_compressed_vertical.js with per-category lazy loading.
 * Block definitions are embedded as eval-able strings and registered on demand.
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const srcFile = path.join(rootDir, 'node_modules', 'openblock-blocks', 'blocks_compressed_vertical.js');
const outFile = path.join(rootDir, 'custom-packages', 'openblock-blocks', 'blocks_compressed_vertical.js');
const blocksDir = path.join(rootDir, 'custom-packages', 'openblock-blocks', 'blocks');

const src = fs.readFileSync(srcFile, 'utf8');

// Find the setup portion (colours, constants, extensions, registerAll)
var setupEnd = src.indexOf('Blockly.ScratchBlocks.VerticalExtensions.registerAll()');
if (setupEnd === -1) throw new Error('Could not find registerAll()');
setupEnd += 'Blockly.ScratchBlocks.VerticalExtensions.registerAll()'.length;
var setupText = src.substring(0, setupEnd) + ';';

// Build set of per-category block files
var categoryFiles = {};
var seen = fs.readdirSync(blocksDir);
for (var i = 0; i < seen.length; i++) {
  var f = seen[i];
  if (f.endsWith('.js') && f !== '_extensions.js' && f !== 'index.js') {
    var cat = f.replace('.js', '');
    var content = fs.readFileSync(path.join(blocksDir, f), 'utf8');
    // Escape for embedding as a string
    var escaped = content
      .replace(/\\/g, '\\\\')
      .replace(/`/g, '\\`')
      .replace(/\$/g, '\\$');
    categoryFiles[cat] = escaped;
  }
}

// Map category file name to internal BLOCK_DEFS key
// device.js blocks use event_ prefix, so merge them into 'event'
var FILE_TO_CATEGORY = {
  'control': 'control',
  'data': 'data',
  'event': 'event',
  'extensions': 'extensions',
  'looks': 'looks',
  'motion': 'motion',
  'operators': 'operators',
  'physics': 'physics',
  'procedures': 'procedures',
  'sensing': 'sensing',
  'sound': 'sound',
  'stdint': 'stdint',
  'ui': 'ui',
  'common': 'common'
};

// Merge device.js blocks into 'event' since they share the event_ prefix
var devicesCode = categoryFiles['device'] || '';
if (devicesCode) {
  if (categoryFiles['event']) {
    categoryFiles['event'] += '\n\n' + devicesCode;
    console.log('  Merged device.js into event BLOCK_DEFS');
  }
}

var BLOCK_DEFS_ENTRIES = [];
for (var fname in FILE_TO_CATEGORY) {
  var cat = FILE_TO_CATEGORY[fname];
  var code = categoryFiles[fname];
  if (!code) {
    console.warn('  WARNING: no block file for ' + fname);
    continue;
  }
  BLOCK_DEFS_ENTRIES.push("  '" + cat + "': `" + code + "`");
}

var blockDefsStr = BLOCK_DEFS_ENTRIES.join(',\n');

var replContent = "// This file replaces blocks_compressed_vertical.js\n";
replContent += "// Auto-generated. Do not edit directly.\n";
replContent += "'use strict';\n\n";

// Essential setup from original
replContent += setupText + "\n";

// Per-category block definitions embedded as eval-able strings
replContent += "// Per-category block definitions (lazy-loaded)\n";
replContent += "(function() {\n";
replContent += "'use strict';\n\n";
replContent += "var BLOCK_DEFS = {\n";
replContent += blockDefsStr + "\n};\n\n";

replContent += "var loaded = {};\n\n";

replContent += `
var CATEGORY_PREFIXES = {
  'motion_': 'motion',
  'looks_': 'looks',
  'sound_': 'sound',
  'event_': 'event',
  'control_': 'control',
  'sensing_': 'sensing',
  'operator_': 'operators',
  'data_': 'data',
  'procedures_': 'procedures',
  'argument_': 'procedures',
  'physics_': 'physics',
  'extension_': 'extensions',
  'ui_': 'ui',
  'math_': 'stdint'
};

function getCategoryForBlock(name) {
  for (var p in CATEGORY_PREFIXES) {
    if (name.indexOf(p) === 0) return CATEGORY_PREFIXES[p];
  }
  return null;
}

function loadCategory(cat) {
  if (loaded[cat]) return;
  var code = BLOCK_DEFS[cat];
  if (!code) return;
  try {
    eval(code);
    loaded[cat] = true;
  } catch(e) {
    // Block load error
  }
}

if (Blockly && Blockly.ScratchBlocks) {
  Blockly.ScratchBlocks.BlocksLoader = {
    init: function() {
      loadCategory('common');
      loadCategory('device');
    },
    load: function(category) {
      if (!category) return;
      loadCategory(category);
      loadCategory('common');
    },
    loadForXml: function(xmlContent) {
      var xmlStr = typeof xmlContent === 'string' ? xmlContent : null;
      if (!xmlStr && xmlContent && xmlContent.outerHTML) {
        xmlStr = xmlContent.outerHTML;
      }
      if (!xmlStr) return;
      var match;
      var typeRegex = /type="([^"]+)"/g;
      var loadedCats = {};
      loadCategory('common');
      while ((match = typeRegex.exec(xmlStr)) !== null) {
        var type = match[1];
        var cat = getCategoryForBlock(type);
        if (cat && !loadedCats[cat]) {
          loadCategory(cat);
          loadedCats[cat] = true;
        }
      }
    },
    isLoaded: function(category) {
      return !!loaded[category];
    }
  };
}

})();
`;

fs.writeFileSync(outFile, replContent);
console.log('Written: ' + outFile + ' (' + replContent.split('\n').length + ' lines)');
console.log('Done!');
