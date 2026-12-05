import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { quizApi } from '@/api/endpoints';
import { errorMessage } from '@/api/client';
import { useToast } from '@/components/feedback/ToastProvider';
import { Button, type ButtonProps } from '@/components/ui';

export function ImportQuizButton({
  groupId,
  folderId,
  onImported,
  variant = 'secondary',
  compact = false,
}: {
  groupId: string;
  folderId: string | null;
  onImported: () => void;
  variant?: ButtonProps['variant'];
  /** Hide the label on narrow screens (header toolbar). */
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const { quiz } = await quizApi.import(groupId, folderId, file);
      toast(`Imported “${quiz.title}”`);
      onImported();
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          void onPick(file);
        }}
      />
      <Button
        variant={variant}
        onClick={() => inputRef.current?.click()}
        loading={busy}
        icon={<Upload className="h-4 w-4" />}
        aria-label="Import quiz"
      >
        <span className={compact ? 'hidden sm:inline' : undefined}>Import quiz</span>
      </Button>
    </>
  );
}
