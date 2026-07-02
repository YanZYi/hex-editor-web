import React from 'react';
import { offsetToHex } from '../../utils/hexUtils';
import { formatOffset } from '../../utils/formatUtils';

interface OffsetColumnProps {
  offset: number;
}

/** Offset address column - displays row offset in hex + decimal format */
const OffsetColumn: React.FC<OffsetColumnProps> = ({ offset }) => {
  return (
    <span className="offset-cell" title={formatOffset(offset)}>
      {offsetToHex(offset)}
    </span>
  );
};

export default OffsetColumn;
