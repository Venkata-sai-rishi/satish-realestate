// src/pages/admin/AdminNeighborhoods.tsx
export default function AdminNeighborhoods() {
  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl text-stone mb-2">Neighborhood Guides</h1>
      <p className="text-warm text-[14px] mb-6">Manage neighborhood content displayed on the site.</p>
      <div className="bg-white rounded-md border border-border p-8 text-center shadow-sm">
        <div className="text-4xl mb-3">📍</div>
        <p className="text-stone font-semibold text-[15px] mb-1">Neighborhood Manager</p>
        <p className="text-warm text-[14px]">Use the API endpoints at <code className="bg-sand px-2 py-0.5 rounded text-tc text-[12px]">POST /api/admin/neighborhoods</code> to create neighborhood guides.<br/>Full CRUD UI mirrors the Testimonials admin — implement similarly using the same drawer pattern.</p>
      </div>
    </div>
  );
}
