'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { findUser } from '@/app/actions';

const formSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

// This is the reverse of the pseudoHash function for debugging
const pseudoUnHash = (hash: string) => {
  if (!hash.endsWith('-hashed')) return 'Invalid hash';
  return hash.replace('-hashed', '').split('').reverse().join('');
};

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [debugPassword, setDebugPassword] = useState<string | null>(null);
  const { login } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });
  
  const watchedUsername = form.watch('username');

  useEffect(() => {
    const fetchDebugPassword = async () => {
      if (watchedUsername && watchedUsername.length >= 3) {
        const user = await findUser(watchedUsername);
        if (user && user.passwordHash) {
          setDebugPassword(pseudoUnHash(user.passwordHash));
        } else {
          setDebugPassword(null);
        }
      } else {
        setDebugPassword(null);
      }
    };
    
    // Debounce the fetch
    const timeoutId = setTimeout(fetchDebugPassword, 500);
    return () => clearTimeout(timeoutId);

  }, [watchedUsername]);

  const handleCopyPassword = () => {
    if (debugPassword) {
      navigator.clipboard.writeText(debugPassword);
      toast({
        title: "Copied!",
        description: "The expected password has been copied to your clipboard.",
      });
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    const result = await login(values.username, values.password);
    if (result.success) {
      toast({
        title: 'Login Successful',
        description: `Welcome back, ${values.username}!`,
      });
      router.push('/dashboard');
    } else {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: result.message,
      });
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="font-headline">Login</CardTitle>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="your_username" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Log In
            </Button>
            
            {debugPassword && (
              <div 
                className="mt-4 text-center text-sm text-muted-foreground p-2 border rounded-md bg-muted/50 cursor-pointer hover:bg-muted/80"
                onClick={handleCopyPassword}
              >
                <p>Expected password for <span className="font-bold text-primary">{watchedUsername}</span>:</p>
                <p className="font-mono text-lg text-destructive">{debugPassword}</p>
                <p className="text-xs mt-1">(Click to copy)</p>
              </div>
            )}

            <p className="text-sm text-muted-foreground">
              Don&apos;t have an account?{' '}
              <Button variant="link" asChild className="p-0 h-auto">
                <Link href="/register">Sign up</Link>
              </Button>
            </p>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
