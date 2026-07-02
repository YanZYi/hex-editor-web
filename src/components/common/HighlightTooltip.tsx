import React from 'react';
import { Tooltip } from '@mui/material';
import { FileRegion } from '../../types';
import { formatOffset, formatRegionType } from '../../utils/formatUtils';

interface HighlightTooltipProps {
  region: FileRegion | null;
  isSearchHighlight?: boolean;
  searchPattern?: string;
  children: React.ReactElement;
}

/** Tooltip for region and search highlights */
const HighlightTooltip: React.FC<HighlightTooltipProps> = ({
  region,
  isSearchHighlight = false,
  searchPattern,
  children,
}) => {
  let tooltipContent = '';

  if (isSearchHighlight && searchPattern) {
    tooltipContent = `Search match: "${searchPattern}"`;
  }

  if (region) {
    tooltipContent = tooltipContent
      ? `${tooltipContent}\nRegion: ${region.name} (${formatRegionType(region.type)})\n${formatOffset(region.startOffset)} → ${formatOffset(region.endOffset)}\n${region.description}`
      : `Region: ${region.name} (${formatRegionType(region.type)})\n${formatOffset(region.startOffset)} → ${formatOffset(region.endOffset)}\n${region.description}`;
  }

  if (!tooltipContent) return children;

  return (
    <Tooltip title={tooltipContent} arrow placement="top">
      {children}
    </Tooltip>
  );
};

export default HighlightTooltip;
