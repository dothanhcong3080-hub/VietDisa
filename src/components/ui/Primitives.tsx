import React, { useState } from 'react';
import { BookOpen, AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#183B37]';
  const sizes = {
    sm: 'px-3.5 py-2 text-xs min-h-[36px]',
    md: 'px-5 py-2.5 text-sm min-h-[42px]',
    lg: 'px-7 py-3.5 text-sm min-h-[48px]',
  };
  const variants = {
    primary: 'bg-[#183B37] text-[#F5F1E8] hover:bg-[#122D2A]',
    secondary: 'bg-[#FFFEFA] text-[#282C29] border border-[#282C29]/20 hover:border-[#183B37] hover:text-[#183B37]',
    ghost: 'text-[#282C29] hover:bg-[#282C29]/6',
    danger: 'bg-[#9B362A] text-[#FFFEFA] hover:bg-[#7D2B21]',
  };
  return <button type={type} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props} />;
}

export function Surface({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-[#FFFEFA] border border-[#282C29]/12 ${className}`}>
      {children}
    </div>
  );
}

export function AlertBanner({
  tone = 'info',
  title,
  children,
  className = '',
}: {
  tone?: 'info' | 'warning' | 'error' | 'success';
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const styles = {
    info: 'bg-[#183B37]/6 border-[#183B37]/20 text-[#183B37]',
    warning: 'bg-[#B69A63]/14 border-[#B69A63]/35 text-[#664A15]',
    error: 'bg-[#9B362A]/8 border-[#9B362A]/25 text-[#7D2B21]',
    success: 'bg-[#1F5B42]/8 border-[#1F5B42]/25 text-[#1F5B42]',
  };
  const Icon =
    tone === 'error'
      ? AlertCircle
      : tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
      ? AlertTriangle
      : Info;
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`border px-4 py-3 text-sm leading-relaxed flex items-start gap-3 ${styles[tone]} ${className}`}
    >
      <Icon className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="min-w-0">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="border border-dashed border-[#282C29]/20 bg-[#FFFEFA] px-6 py-12 text-center">
      <p className="font-display text-xl text-[#282C29]">{title}</p>
      <p className="mt-2 text-sm text-[#5A605B] max-w-md mx-auto leading-relaxed">{description}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EBE4D6] text-[#183B37]/65 p-6 text-center ${className}`}
      >
        <BookOpen className="w-7 h-7 mb-2 stroke-[1.5]" aria-hidden="true" />
        <span className="font-display text-sm text-[#282C29]/75 line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function SectionHeading({
  kicker,
  title,
  description,
  className = '',
}: {
  kicker?: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      {kicker && (
        <p className="text-xs font-medium tracking-[0.08em] text-[#A7674C] mb-2">
          {kicker}
        </p>
      )}
      <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium text-[#282C29] tracking-[-0.015em] leading-[1.2]">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-base text-[#5A605B] max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}

export function FieldLabel({
  htmlFor,
  children,
  required,
}: {
  htmlFor: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-[#282C29] mb-1.5">
      {children}
      {required && <span className="text-[#9B362A] ml-1" aria-hidden="true">*</span>}
    </label>
  );
}
