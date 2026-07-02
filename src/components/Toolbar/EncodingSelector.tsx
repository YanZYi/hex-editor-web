import React from 'react';
import { FormControl, InputLabel, Select, MenuItem, SelectChangeEvent } from '@mui/material';
import { useViewStore } from '../../stores/useViewStore';
import { getSupportedEncodings } from '../../services/encodingService';

/** Encoding selector dropdown - allows switching between encoding formats */
const EncodingSelector: React.FC = () => {
  const currentEncoding = useViewStore((s) => s.currentEncoding);
  const setEncoding = useViewStore((s) => s.setEncoding);
  const encodings = getSupportedEncodings();

  const handleChange = (e: SelectChangeEvent<string>) => {
    setEncoding(e.target.value);
  };

  return (
    <FormControl size="small" sx={{ minWidth: 160 }}>
      <InputLabel id="encoding-select-label">Encoding</InputLabel>
      <Select
        labelId="encoding-select-label"
        id="encoding-select"
        value={currentEncoding}
        label="Encoding"
        onChange={handleChange}
      >
        {encodings.map((enc) => (
          <MenuItem key={enc.value} value={enc.value}>
            {enc.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default EncodingSelector;
