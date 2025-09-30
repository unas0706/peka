import { RegisterForm } from '@/components/auth/RegisterForm';

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <h1 className="mb-8 text-center font-headline text-4xl font-bold text-primary">
          Create a Peka Account
        </h1>
        <RegisterForm />
      </div>
    </main>
  );
}
