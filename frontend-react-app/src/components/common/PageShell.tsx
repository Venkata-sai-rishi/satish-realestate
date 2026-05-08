import clsx from 'clsx';

interface Props {
  children: React.ReactNode;
  /** default: full content width; narrow = contact-style pages */
  variant?: 'default' | 'narrow';
  className?: string;
}

export default function PageShell({ children, variant = 'default', className }: Props) {
  return (
    <div className={clsx(variant === 'narrow' ? 'ds-page-narrow' : 'ds-page', className)}>
      {children}
    </div>
  );
}
