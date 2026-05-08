// src/pages/admin/AdminCommunities.tsx
export default function AdminCommunities() {
  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl text-stone mb-2">Builder Communities</h1>
      <p className="text-warm text-[14px] mb-6">Manage new construction communities for the New Construction Explorer.</p>
      <div className="bg-white rounded-md border border-border p-8 text-center shadow-sm">
        <div className="text-4xl mb-3">🏗️</div>
        <p className="text-stone font-semibold text-[15px] mb-1">Communities Manager</p>
        <p className="text-warm text-[14px]">Full CRUD — mirror AdminTestimonials drawer pattern.<br/>API: <code className="bg-sand px-2 py-0.5 rounded text-tc text-[12px]">GET/POST/PUT/DELETE /api/admin/communities</code></p>
      </div>
    </div>
  );
}
