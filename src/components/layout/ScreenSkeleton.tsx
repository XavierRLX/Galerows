import './screen-skeleton.css'

type ScreenSkeletonProps = { variant: 'landing' | 'hub' | 'screen' }

export function ScreenSkeleton({ variant }: ScreenSkeletonProps) {
  return <div className={`screen-skeleton screen-skeleton--${variant}`} role="status" aria-label="Carregando tela">
    <div className="sk-layout" aria-hidden="true">
      {variant === 'landing' ? <>
        <div className="sk-landing-header"><i className="sk-brand" /><i className="sk-menu" /></div>
        <div className="sk-landing-hero">
          <div className="sk-copy"><i className="sk-line sk-short" /><i className="sk-title" /><i className="sk-title sk-medium" /><i className="sk-line" /><i className="sk-line sk-medium" /><i className="sk-cta" /></div>
          <div className="sk-stage"><i /><i /><i /></div>
        </div>
      </> : variant === 'hub' ? <>
        <i className="sk-group" />
        <i className="sk-heading" />
        <div className="sk-filters"><i /><i /><i /></div>
        <div className="sk-stage"><i /><i /><i /></div>
        <i className="sk-controls" />
        <i className="sk-all-games" />
        <i className="sk-heading sk-small" />
        <div className="sk-upcoming"><i /><i /><i /></div>
      </> : <><i className="sk-heading" /><i className="sk-title" /><i className="sk-line" /><i className="sk-content" /><i className="sk-cta" /></>}
    </div>
  </div>
}
