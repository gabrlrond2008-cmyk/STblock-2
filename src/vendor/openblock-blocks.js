import ScratchBlocks from 'openblock-blocks';
import initBlocksLoader from 'openblock-blocks/blocks';

var blocksLoader = initBlocksLoader(ScratchBlocks);
if (blocksLoader) {
  blocksLoader.init();
}

export default ScratchBlocks;
