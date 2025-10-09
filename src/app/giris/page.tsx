import { Metadata } from 'next';
import LoginForm from '@/components/auth/LoginForm'

export const metadata: Metadata = {
  title: 'Giriş Yap',
  description: 'Hesabınıza giriş yapın',
};

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <LoginForm />
    </div>
  );
}