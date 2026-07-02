import React from 'react';
import { Box } from '@mui/material';
import { FileRegion } from '../../types';
import { formatOffset } from '../../utils/formatUtils';

interface RegionHighlightProps {
  regions: FileRegion[];
  totalBytes: number;
  onRegionClick: (region: FileRegion) => void;
}

/** Region highlight overlay - shows colored stripes for file regions */
const RegionHighlight: React.FC<RegionHighlightProps> = ({
  regions,
  totalBytes,
  onRegionClick,
}) => {
  if (regions.length === 0) return null;

  return (
    <Box sx={{ position: 'relative', width: '100%', height: 6, mt: 0.5 }}>
      {regions.map((region, idx) => {
        const startPercent = (region.startOffset / totalBytes) * 100;
        const widthPercent = ((region.endOffset - region.startOffset) / totalBytes) * 100;

        return (
          <Box
            key={idx}
            sx={{
              position: 'absolute',
              left: `${startPercent}%`,
              width: `${widthPercent}%`,
              height: 6,
              backgroundColor: region.color,
              opacity: 0.7,
              borderRadius: 1,
              cursor: 'pointer',
              transition: 'opacity 0.2s',
              '&:hover': { opacity: 1 },
            }}
            onClick={() => onRegionClick(region)}
            title={`${region.name}\n${formatOffset(region.startOffset)} - ${formatOffset(region.endOffset)}\n${region.description}`}
          />
        );
      })}
    </Box>
  );
};

export default RegionHighlight;
