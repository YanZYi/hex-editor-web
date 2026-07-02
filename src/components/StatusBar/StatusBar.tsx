import React from 'react';
import { Box, Typography } from '@mui/material';
import { useFileStore } from '../../stores/useFileStore';
import { useEditorStore } from '../../stores/useEditorStore';
import { useViewStore } from '../../stores/useViewStore';
import { useStructureStore } from '../../stores/useStructureStore';
import { formatFileSize, formatOffset, formatRegionType } from '../../utils/formatUtils';
import { CellType } from '../../types';

/** Status bar component - shows file info, cursor position, encoding, and selection */
const StatusBar: React.FC = () => {
  const currentFile = useFileStore((s) => s.currentFile);
  const cursor = useEditorStore((s) => s.cursor);
  const selection = useEditorStore((s) => s.selection);
  const currentEncoding = useViewStore((s) => s.currentEncoding);
  const detectedFormat = useStructureStore((s) => s.detectedFormat);

  const region = useStructureStore((s) => s.getRegionAtOffset(cursor.offset));

  if (!currentFile) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 2,
          py: 0.5,
          borderTop: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          minHeight: 28,
          fontSize: 12,
          color: 'text.secondary',
        }}
      >
        No file loaded
      </Box>
    );
  }

  const byteValue = currentFile.bytes[cursor.offset];

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        px: 2,
        py: 0.5,
        borderTop: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
        minHeight: 28,
        fontSize: 12,
        color: 'text.secondary',
        overflow: 'hidden',
      }}
    >
      <Typography variant="caption" noWrap>
        {currentFile.name} | {formatFileSize(currentFile.size)} | {detectedFormat || 'Unknown'}
      </Typography>
      <Typography variant="caption" noWrap sx={{ ml: 2 }}>
        Offset: {formatOffset(cursor.offset)}
      </Typography>
      <Typography variant="caption" noWrap>
        Cell: {cursor.activeCell === CellType.HEX ? 'Hex' : 'ASCII'}
      </Typography>
      {byteValue !== undefined && (
        <Typography variant="caption" noWrap>
          Byte: 0x{byteValue.toString(16).toUpperCase().padStart(2, '0')} ({byteValue})
        </Typography>
      )}
      {selection.isActive && (
        <Typography variant="caption" noWrap sx={{ color: 'primary.main' }}>
          Selected: {selection.length} bytes ({formatOffset(selection.startOffset)}-{formatOffset(selection.endOffset)})
        </Typography>
      )}
      {region && (
        <Typography variant="caption" noWrap sx={{ color: region.color }}>
          Region: {region.name} ({formatRegionType(region.type)})
        </Typography>
      )}
      <Typography variant="caption" noWrap sx={{ ml: 'auto' }}>
        {currentEncoding}
      </Typography>
    </Box>
  );
};

export default StatusBar;
