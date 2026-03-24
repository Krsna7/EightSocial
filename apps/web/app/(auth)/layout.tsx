// Layout for all auth pages (/login, /signup, etc.)
// Route groups like (auth) don't affect the URL — /login stays /login.
// The group just lets us apply a shared layout to auth pages only.
// This layout centers the content vertically and horizontally on screen.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4">
      {children}
    </main>
  );
}
