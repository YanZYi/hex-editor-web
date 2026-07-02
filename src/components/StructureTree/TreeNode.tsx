import React from 'react';
import { TreeItem } from '@mui/lab';
import { Box, Typography } from '@mui/material';
import { FileRegion } from '../../types';
import { formatOffset, formatRegionType, formatFileSize } from '../../utils/formatUtils';

interface TreeNodeProps {
  region: FileRegion;
  onClick: () => void;
}

/** Tree node for a file region - shows name, offset range, size, and type */
const TreeNode: React.FC<TreeNodeProps> = ({ region, onClick }) => {
  const size = region.endOffset - region.startOffset;
  const label = (
    <Box sx={{ display: 'flex', flexDirection: 'column', cursor: 'pointer' }} onClick={onClick}>
      <Typography variant="body2" sx={{ fontWeight: 'bold', color: region.color }}>
        {region.name}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {formatOffset(region.startOffset)} → {formatOffset(region.endOffset)} | {formatFileSize(size)} | {formatRegionType(region.type)}
      </Typography>
      {region.description && (
        <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          {region.description}
        </Typography>
      )}
    </Box>
  );

  return (
    <TreeItem
      nodeId={`region-${region.startOffset}`}
      label={label}
    />
  );
};

export default TreeNode;
