import { LoginForm } from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <h1 className="mb-8 text-center font-headline text-4xl font-bold text-primary">
          Welcome Back to Peka
        </h1>
        <LoginForm />
      </div>
    </main>
  );
}
