import { getTranslations } from 'next-intl/server';
import { LoginPageClient } from './LoginPageClient';
export const generateMetadata = async () => ({ title: (await getTranslations('login'))('title') });
export default function LoginPage() {
  return <LoginPageClient />;
}
