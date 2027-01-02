/* eslint-disable @next/next/no-img-element */
export function BrandMark({ className = "" }: { className?: string }) {
  return <img src="/brand-logo.png" alt="SmartAgenda" className={`${className} rounded-md object-contain`} />;
}
