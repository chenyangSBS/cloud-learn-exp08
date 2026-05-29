import Link from "next/link";
import { GraduationCap, Sparkles } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      {/* Top navigation */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center gap-6 px-6">
          <Link
            href="/admin/courses"
            className="flex items-center gap-2 font-semibold"
          >
            <GraduationCap className="h-5 w-5" />
            <span>CloudLearnX Admin</span>
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link
              href="/admin/courses"
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Courses
            </Link>
            <Link
              href="/admin/ai-tools"
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Tools
            </Link>
          </nav>
        </div>
      </header>

      {/* Page content */}
      <main className="p-6">{children}</main>
    </div>
  );
}
