export default function Footer() {
  return (
    <footer className="border-t border-border pt-2 pb-2 text-sm text-center text-foreground px-6">
      <span>&copy; {new Date().getFullYear()} JobSparks. All rights reserved.</span>
    </footer>
  );
}
