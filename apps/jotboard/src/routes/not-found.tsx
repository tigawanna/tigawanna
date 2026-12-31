export default function NotFoundRoute() {
  return (
    <div class="flex flex-col items-center gap-3 py-24 text-center">
      <img src="/favicon.svg" alt="" class="h-10 w-10 opacity-80" />
      <p class="text-sm text-muted-foreground">No page at this address.</p>
      <a href="/" class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground">
        Back to projects
      </a>
    </div>
  );
}
