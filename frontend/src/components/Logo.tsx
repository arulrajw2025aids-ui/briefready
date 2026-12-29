import React from 'react';
import { Link } from 'react-router-dom';

interface LogoProps {
  variant?: 'dark' | 'light';
  to?: string;
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'light',
  to = '/',
  compact = false,
}) => {
  const textColor = variant === 'dark' ? 'text-white' : 'text-slate-900';
  const subColor = variant === 'dark' ? 'text-slate-400' : 'text-slate-500';

  const content = (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-500/30">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M7 4.5H14.5L19 9V19.5C19 20.0523 18.5523 20.5 18 20.5H7C6.44772 20.5 6 20.0523 6 19.5V5.5C6 4.94772 6.44772 4.5 7 4.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 13.5L11.2 15.2L15 11.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className={`text-[15px] font-semibold tracking-tight ${textColor}`}>
            BriefReady
          </span>
          <span className={`text-[10px] font-medium tracking-wide uppercase mt-0.5 ${subColor}`}>
            Scope Review AI
          </span>
        </div>
      )}
    </div>
  );

  if (!to) return content;
  return (
    <Link to={to} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
};
