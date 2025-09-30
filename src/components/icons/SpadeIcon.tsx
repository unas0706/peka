import { cn } from "@/lib/utils";

export const SpadeIcon = ({ className }: { className?: string }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("lucide lucide-spade", className)}
    >
      <path d="M12 2c-2.25 4.75-4.5 7-4.5 9.5a4.5 4.5 0 1 0 9 0c0-2.5-2.25-4.75-4.5-9.5z" />
      <path d="M12 22v-4" />
      <path d="M7 16h10" />
    </svg>
  );
  
