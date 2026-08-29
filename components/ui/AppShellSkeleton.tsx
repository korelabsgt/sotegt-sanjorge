function BannerSkeleton() {
  return (
    <div className="flex w-full max-w-3xl mx-auto min-w-0 flex-col items-center gap-1.5 px-2 py-0.5">
      <div className="h-8 w-56 rounded-lg bg-slate-200 sm:h-9 sm:w-72 xl:h-10 xl:w-80" />
      <div className="h-4 w-64 rounded-md bg-slate-100 sm:h-5 sm:w-80" />
      <div className="mt-0.5 flex flex-wrap items-center justify-center gap-2">
        <div className="h-4 w-28 rounded bg-slate-200 sm:w-36" />
        <div className="h-6 w-40 rounded-full bg-slate-100 sm:w-44" />
      </div>
    </div>
  );
}

function NavAuthSkeleton() {
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="h-4 w-28 rounded-md bg-slate-200 md:h-5 md:w-36" />
      <div className="inline-flex items-center gap-0.5 rounded-2xl border border-slate-200/80 bg-white p-1">
        <div className="h-9 w-11 rounded-xl bg-slate-200" />
        <span className="mx-0.5 h-5 w-px bg-slate-200" />
        <div className="h-9 w-11 rounded-xl bg-slate-200" />
        <span className="mx-0.5 h-5 w-px bg-slate-200" />
        <div className="h-9 w-28 rounded-xl bg-slate-200 md:w-32" />
      </div>
    </div>
  );
}

function VerContentSkeleton() {
  return (
    <div className="flex flex-col px-2 md:px-6">
      <div className="mb-6 space-y-3 border-b border-slate-100 pb-5">
        <div className="flex flex-col gap-3 pt-1.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex w-full items-center justify-center gap-3 lg:w-auto lg:justify-start">
            <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-200" />
            <div className="space-y-2 text-center lg:text-left">
              <div className="mx-auto h-5 w-36 rounded-md bg-slate-200 lg:mx-0" />
              <div className="mx-auto h-3 w-52 rounded-md bg-slate-100 lg:mx-0" />
            </div>
          </div>
          <div className="h-[52px] w-full rounded-2xl bg-slate-200 lg:max-w-md" />
        </div>
        <div className="h-12 rounded-2xl bg-slate-200" />
      </div>

      <div className="mb-6 flex gap-2 md:border-b md:border-slate-200 md:pb-0">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-12 flex-1 rounded-lg bg-slate-200 md:h-11 md:rounded-b-none md:rounded-t-lg"
          />
        ))}
      </div>

      <div className="mb-6 rounded-2xl bg-slate-100/95 p-1.5">
        <div className="space-y-4 rounded-xl bg-white p-4 md:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-slate-200" />
              <div className="space-y-2">
                <div className="h-3 w-28 rounded bg-slate-100" />
                <div className="h-4 w-56 rounded bg-slate-200" />
              </div>
            </div>
            <div className="flex items-end gap-3 lg:justify-end">
              <div className="h-8 w-32 rounded-md bg-slate-200" />
              <div className="h-7 w-16 rounded-full bg-slate-100" />
            </div>
          </div>
          <div className="h-4 rounded-full bg-slate-200" />
        </div>
      </div>

      <div className="mb-3 h-5 w-48 rounded bg-slate-200" />

      <div className="flex flex-col gap-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex h-20 items-center gap-4 rounded-lg border border-slate-100 bg-white p-4"
          >
            <div className="h-8 w-8 shrink-0 rounded-lg bg-slate-100" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 rounded bg-slate-200" />
              <div className="h-3 w-1/4 rounded bg-slate-100" />
            </div>
            <div className="hidden h-10 w-24 rounded-lg bg-slate-100 md:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AppShellSkeleton() {
  return (
    <div className="flex min-h-screen flex-1 animate-pulse flex-col">
      <nav className="w-full border-b border-gray-100">
        <div className="grid grid-cols-[1fr_auto] items-center gap-2 px-2.5 py-1 min-h-[4.5rem] xl:grid-cols-[minmax(140px,auto)_minmax(0,1fr)_minmax(140px,auto)] xl:gap-3 xl:px-4 xl:min-h-[5rem]">
          <div className="ml-2.5 flex min-w-0 shrink-0 items-start">
            <div className="mt-5 flex flex-row items-center gap-2.5 md:gap-3">
              <div className="ml-1 h-16 w-16 shrink-0 rounded-2xl bg-slate-200 md:h-[6.5rem] md:w-28" />
              <div className="space-y-2 pl-2 md:pl-0">
                <div className="h-3.5 w-36 rounded-md bg-slate-200 md:h-6 md:w-56" />
                <div className="h-3.5 w-32 rounded-md bg-slate-200 md:h-6 md:w-48" />
              </div>
            </div>
          </div>
          <div className="hidden min-w-0 items-center justify-center px-2 xl:flex">
            <BannerSkeleton />
          </div>
          <div className="shrink-0 justify-self-end">
            <NavAuthSkeleton />
          </div>
        </div>
      </nav>

      <div className="w-full border-b border-blue-100 bg-blue-50/50 px-3 py-3 sm:px-4 sm:py-3.5 xl:hidden">
        <BannerSkeleton />
      </div>

      <main className="flex w-full flex-grow flex-col gap-5 self-center">
        <VerContentSkeleton />
      </main>

      <footer className="mt-auto border-t border-foreground/10 bg-gray-100 px-6 pb-6 pt-5">
        <div className="mx-auto flex flex-col items-center justify-between gap-4 md:flex-row md:gap-0">
          <div className="w-full space-y-2 md:w-auto">
            <div className="h-4 w-40 rounded bg-slate-200" />
            <div className="h-3 w-48 rounded bg-slate-100" />
          </div>
          <div className="w-full space-y-2 md:w-auto md:items-end">
            <div className="ml-auto h-3 w-52 rounded bg-slate-200" />
            <div className="ml-auto h-3 w-16 rounded bg-slate-100" />
          </div>
        </div>
      </footer>
    </div>
  );
}

export { BannerSkeleton, NavAuthSkeleton, VerContentSkeleton };
