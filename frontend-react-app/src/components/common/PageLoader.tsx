// src/components/common/PageLoader.tsx
export default function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[300px] gap-4">
      <div className="w-12 h-12 bg-tc rounded-xl flex items-center justify-center font-serif text-xl text-white shadow-[0_8px_24px_rgba(181,69,27,.3)]">
        SK
      </div>
      <div className="w-36 h-0.5 bg-sand-3 rounded overflow-hidden">
        <div className="h-full bg-tc animate-[pf_1.5s_ease_infinite]" style={{ animation: 'slideRight 1.2s ease infinite' }} />
      </div>
      <style>{`@keyframes slideRight { 0%{width:0;margin-left:0} 50%{width:100%;margin-left:0} 100%{width:0;margin-left:100%} }`}</style>
    </div>
  );
}
