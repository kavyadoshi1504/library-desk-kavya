import type { ButtonHTMLAttributes } from 'react';
type Variant = 'primary' | 'secondary' | 'danger';
const variants: Record<Variant, string> = {
  primary: 'border-transparent bg-primary text-primary-foreground',
  secondary: 'border-input bg-background text-foreground',
  danger: 'border-danger bg-background text-danger',
};
export const buttonCls = (variant: Variant = 'primary') =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-4 text-base font-medium hover:opacity-90 disabled:opacity-60 ${variants[variant]}`;
export function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type={type} className={`${buttonCls(variant)} ${className}`} {...rest} />;
}
