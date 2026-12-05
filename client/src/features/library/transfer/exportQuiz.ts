import { quizApi } from '@/api/endpoints';
import { downloadFile } from './downloadFile';

export async function exportQuiz(id: string) {
  const { blob, filename } = await quizApi.export(id);
  downloadFile(blob, filename);
}
