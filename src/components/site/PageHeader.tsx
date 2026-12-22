interface PageHeaderProps {
  title: string;
  children?: React.ReactNode;
}

export function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <div className="bg-ink text-white">
      <div className="wrap pt-28 pb-14 sm:pt-36 sm:pb-20">
        <h1 className="intro-rise text-[clamp(3rem,8vw,8rem)]">{title}</h1>
        {children && <div className="mt-8 max-w-[58ch] text-lg sm:text-xl">{children}</div>}
      </div>
    </div>
  );
}
