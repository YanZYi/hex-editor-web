import React from 'react';
import { FileRegion } from '../../types';

interface AsciiCellProps {
  char: string;
  offset: number;
  isCursor: boolean;
  isSelected: boolean;
  isSearchHighlight: boolean;
  region: FileRegion | undefined;
  onClick: (e: React.MouseEvent) => void;
}

/** ASCII/encoded character cell - displays decoded character */
const AsciiCell: React.FC<AsciiCellProps> = ({
  char,
  offset,
  isCursor,
  isSelected,
  isSearchHighlight,
  region,
  onClick,
}) => {
  // Determine CSS classes
  let className = 'ascii-cell';
  if (isCursor) className += ' selected';
  if (isSelected && !isCursor) className += ' selected';
  if (isSearchHighlight) className += ' search-highlight';
  if (region) {
    className += ` region-${region.type.toLowerCase()}`;
  }

  const style: React.CSSProperties = {
    color: char === '·' || char === '' ? 'var(--hex-null-byte)' : 'var(--hex-ascii-color)',
    ...(isCursor ? { outline: '2px solid var(--hex-highlight-selection)', outlineOffset: -1 } : {}),
  };

  return (
    <span
      className={className}
      style={style}
      onClick={onClick}
      title={`Offset: ${offset} (0x${offset.toString(16).padStart(8, '0')})`}
    >
      {char}
    </span>
  );
};

export default AsciiCell;
