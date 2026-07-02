import React from 'react';
import { FileRegion } from '../../types';
import { byteToHex } from '../../utils/hexUtils';

interface HexCellProps {
  byteValue: number;
  offset: number;
  isCursor: boolean;
  isSelected: boolean;
  isSearchHighlight: boolean;
  region: FileRegion | undefined;
  onClick: (e: React.MouseEvent) => void;
}

/** Read-only hex byte cell - displays byte as 2-digit hex, no inline editing */
const HexCell: React.FC<HexCellProps> = ({
  byteValue,
  offset,
  isCursor,
  isSelected,
  isSearchHighlight,
  region,
  onClick,
}) => {
  // Determine CSS classes
  let className = 'hex-cell';
  if (isCursor) className += ' selected';
  if (isSelected && !isCursor) className += ' selected';
  if (isSearchHighlight) className += ' search-highlight';
  if (region) {
    className += ` region-${region.type.toLowerCase()}`;
  }

  // Style overrides for null bytes
  const isNull = byteValue === 0;
  const style: React.CSSProperties = {
    color: isNull ? 'var(--hex-null-byte)' : 'var(--hex-byte-color)',
    ...(isCursor ? { outline: '2px solid var(--hex-highlight-selection)', outlineOffset: -1 } : {}),
  };

  return (
    <span
      className={className}
      style={style}
      onClick={onClick}
      title={`Offset: ${offset} (0x${offset.toString(16).padStart(8, '0')})\nValue: ${byteToHex(byteValue)} (${byteValue})`}
    >
      {byteToHex(byteValue)}
    </span>
  );
};

export default HexCell;
