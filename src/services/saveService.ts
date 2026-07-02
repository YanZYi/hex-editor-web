import { useFileStore } from '../stores/useFileStore';
import { useEditorStore } from '../stores/useEditorStore';
import { EditHistory } from '../types';

/**
 * Save file - overwrite the original file in memory.
 * Since we're a pure frontend app, "save" means updating the file store's bytes
 * with the working copy. For actual disk save, user should use export/download.
 */
export function saveFile(): boolean {
  const currentFile = useFileStore.getState().currentFile;
  const workingBytes = useEditorStore.getState().workingBytes;
  const editHistory = useEditorStore.getState().editHistory;

  if (!currentFile || !workingBytes) return false;

  // Update the file bytes with working copy
  useFileStore.setState({
    currentFile: {
      ...currentFile,
      bytes: new Uint8Array(workingBytes),
    },
  });

  // Clear edit history after save (changes are committed)
  editHistory.clear();
  useEditorStore.setState({ editHistory });

  return true;
}
