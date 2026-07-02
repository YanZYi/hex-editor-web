import { useEffect, useCallback } from 'react';
import { useEditorStore } from '../stores/useEditorStore';
import { useViewStore } from '../stores/useViewStore';
import { saveFile } from '../services/saveService';

/**
 * Hook to handle keyboard shortcuts for the hex editor.
 * Ctrl+Z: Undo
 * Ctrl+Y / Ctrl+Shift+Z: Redo
 * Ctrl+F: Open search dialog
 * Ctrl+G: Open jump dialog
 * Ctrl+S: Save file
 * Ctrl+H: Open replace dialog
 * Ctrl+I: Open insert dialog
 * Ctrl+E: Open export dialog
 */
export function useKeyboardShortcuts(): void {
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const toggleSearchDialog = useViewStore((s) => s.toggleSearchDialog);
  const toggleJumpDialog = useViewStore((s) => s.toggleJumpDialog);
  const toggleReplaceDialog = useViewStore((s) => s.toggleReplaceDialog);
  const toggleInsertDialog = useViewStore((s) => s.toggleInsertDialog);
  const toggleExportDialog = useViewStore((s) => s.toggleExportDialog);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Skip if in input/textarea (allow normal typing)
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
        // Only handle Ctrl+Z/Y for undo/redo even in inputs
        if (e.ctrlKey && !e.altKey && e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          undo();
          return;
        }
        if (e.ctrlKey && !e.altKey && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
          e.preventDefault();
          redo();
          return;
        }
        return;
      }

      if (e.ctrlKey && !e.altKey) {
        switch (e.key) {
          case 'z':
            if (e.shiftKey) {
              e.preventDefault();
              redo();
            } else {
              e.preventDefault();
              undo();
            }
            break;
          case 'y':
            e.preventDefault();
            redo();
            break;
          case 'f':
            e.preventDefault();
            toggleSearchDialog();
            break;
          case 'g':
            e.preventDefault();
            toggleJumpDialog();
            break;
          case 's':
            e.preventDefault();
            saveFile();
            break;
          case 'h':
            e.preventDefault();
            toggleReplaceDialog();
            break;
          case 'i':
            e.preventDefault();
            toggleInsertDialog();
            break;
          case 'e':
            e.preventDefault();
            toggleExportDialog();
            break;
          default:
            break;
        }
      }
    },
    [undo, redo, toggleSearchDialog, toggleJumpDialog, toggleReplaceDialog, toggleInsertDialog, toggleExportDialog]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}
