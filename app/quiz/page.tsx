import { redirect } from 'next/navigation';

export default function QuizRedirectPage() {
  redirect('/?tab=quiz');
}
