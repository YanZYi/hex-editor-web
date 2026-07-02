import { useCallback, useRef, useState } from 'react';
import { useFileStore } from '../stores/useFileStore';

/**
 * Hook to handle file drag-and-drop on a target element.
 * Returns drag handlers to be applied to the drop zone element.
 */
export function useFileDrop(): {
  onDragOver: (e: React.DragEvent) => void;
  onDragEnter: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  isDragging: boolean;
} {
  const loadFile = useFileStore((s) => s.loadFile);
  const [isDragging, setIsDragging] = useState(false);
  const dragCounterRef = useRef(0);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const onDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current++;
    if (dragCounterRef.current === 1) {
      setIsDragging(true);
    }
  }, [setIsDragging]);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current--;
    if (dragCounterRef.current === 0) {
      setIsDragging(false);
    }
  }, [setIsDragging]);

  const onDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounterRef.current = 0;
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        const file = files[0];
        // Only accept files (not directories)
        if (file.type || file.size > 0) {
          await loadFile(file);
        }
      }
    },
    [loadFile, setIsDragging]
  );

  return {
    onDragOver,
    onDragEnter,
    onDragLeave,
    onDrop,
    isDragging,
  };
}
