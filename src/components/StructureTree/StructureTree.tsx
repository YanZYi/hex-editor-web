import React from 'react';
import { Box, Typography } from '@mui/material';
import TreeView from '@mui/lab/TreeView';
import TreeItem from '@mui/lab/TreeItem';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import TreeNode from './TreeNode';
import { useStructureStore } from '../../stores/useStructureStore';
import { useEditorStore } from '../../stores/useEditorStore';
import { useHexNavigation } from '../../hooks/useHexNavigation';
import { formatOffset, formatRegionType, formatFileSize } from '../../utils/formatUtils';

/** Structure tree main component - shows file regions as a tree */
const StructureTree: React.FC = () => {
  const regions = useStructureStore((s) => s.regions);
  const detectedFormat = useStructureStore((s) => s.detectedFormat);
  const { moveCursor } = useHexNavigation();

  const handleNodeClick = (offset: number) => {
    moveCursor(offset);
  };

  if (regions.length === 0) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography variant="body2" color="text.secondary">
          No file structure detected.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 1 }}>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
        File Structure: {detectedFormat || 'Unknown'}
      </Typography>
      <TreeView
        defaultCollapseIcon={<ExpandMoreIcon />}
        defaultExpandIcon={<ChevronRightIcon />}
        defaultExpanded={['root']}
        sx={{ fontSize: 13 }}
      >
        <TreeItem nodeId="root" label={`File (${detectedFormat})`}>
          {regions.map((region, idx) => (
            <TreeNode
              key={idx}
              region={region}
              onClick={() => handleNodeClick(region.startOffset)}
            />
          ))}
        </TreeItem>
      </TreeView>
    </Box>
  );
};

export default StructureTree;
