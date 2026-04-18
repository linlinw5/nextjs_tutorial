const endpoints = [
  { method: "GET", path: "/api/blogs", description: "List all blogs. Supports ?author= query param." },
  { method: "POST", path: "/api/blogs", description: "Create a blog. Body: { title, content, author, date }." },
  { method: "GET", path: "/api/blogs/[id]", description: "Get a single blog by ID." },
  { method: "PUT", path: "/api/blogs/[id]", description: "Update a blog by ID. All fields optional." },
  { method: "DELETE", path: "/api/blogs/[id]", description: "Delete a blog by ID." },
];

const colors: Record<string, string> = {
  GET: "bg-blue-100 text-blue-700",
  POST: "bg-green-100 text-green-700",
  PUT: "bg-yellow-100 text-yellow-700",
  DELETE: "bg-red-100 text-red-700",
};

export default function HomePage() {
  return (
    <div className="max-w-2xl mx-auto px-8 py-12">
      <h1 className="text-3xl font-bold mb-2">Blog API</h1>
      <p className="text-gray-500 mb-8">Chapter 2 — Route Handlers + SQLite + Drizzle + Zod</p>
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b text-left text-gray-500">
            <th className="pb-2 pr-4 font-medium">Method</th>
            <th className="pb-2 pr-4 font-medium">Path</th>
            <th className="pb-2 font-medium">Description</th>
          </tr>
        </thead>
        <tbody>
          {endpoints.map((ep) => (
            <tr key={ep.method + ep.path} className="border-b">
              <td className="py-3 pr-4">
                <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold ${colors[ep.method]}`}>
                  {ep.method}
                </span>
              </td>
              <td className="py-3 pr-4 font-mono text-gray-700">{ep.path}</td>
              <td className="py-3 text-gray-600">{ep.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
