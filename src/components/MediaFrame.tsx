import { useState } from 'react';
import { Award, Briefcase, Code2, Compass, GraduationCap } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  category?: string;
  title?: string;
  className?: string;
  imgClassName?: string;
  loading?: 'eager' | 'lazy';
}

export function MediaFrame({
  src,
  alt,
  category,
  title,
  className = '',
  imgClassName = '',
  loading = 'lazy',
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  const renderIcon = () => {
    switch (category) {
      case 'Hackathon':
        return <Code2 className="h-7 w-7 text-blue-200/90" aria-hidden="true" />;
      case 'Internship':
        return <Briefcase className="h-7 w-7 text-blue-200/90" aria-hidden="true" />;
      case 'Competition':
        return <Award className="h-7 w-7 text-violet-200/90" aria-hidden="true" />;
      case 'Scholarship':
        return <GraduationCap className="h-7 w-7 text-violet-200/90" aria-hidden="true" />;
      default:
        return <Compass className="h-7 w-7 text-blue-200/90" aria-hidden="true" />;
    }
  };

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0a1628] via-[#132a4f] to-[#312e81] p-5 text-white ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="hero-grid-pattern pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative flex items-center justify-between">
          {renderIcon()}
          {category && (
            <span className="font-mono text-xs font-medium tracking-wide text-blue-200/80">{category}</span>
          )}
        </div>
        {title && <p className="relative max-w-[26ch] text-sm font-semibold leading-snug text-white/95">{title}</p>}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding={loading === 'eager' ? 'sync' : 'async'}
        fetchPriority={loading === 'eager' ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-transform duration-500 ease-out ${imgClassName}`}
      />
    </div>
  );
}
