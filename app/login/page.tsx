import { LoginForm } from "@/components/LoginForm";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  void searchParams;
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#15202b] px-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-black dark:text-white">FlashCards</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Spaced repetition for students</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
