import { redirect } from 'next/navigation';

export default function LettersRedirectPage() {
  redirect('/?tab=letters');
}
