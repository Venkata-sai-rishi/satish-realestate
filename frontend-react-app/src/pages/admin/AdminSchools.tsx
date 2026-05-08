// src/pages/admin/AdminSchools.tsx
export default function AdminSchools() {
  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl text-stone mb-2">School Guides</h1>
      <p className="text-warm text-[14px] mb-6">Manage school information for the School Finder page.</p>
      <div className="bg-white rounded-md border border-border p-8 text-center shadow-sm">
        <div className="text-4xl mb-3">🏫</div>
        <p className="text-stone font-semibold text-[15px] mb-1">School Manager</p>
        <p className="text-warm text-[14px]">Full CRUD UI — implement using the same drawer+table pattern as AdminLeads.<br/>API: <code className="bg-sand px-2 py-0.5 rounded text-tc text-[12px]">GET/POST/PUT/DELETE /api/admin/schools</code></p>
      </div>
    </div>
  );
}
