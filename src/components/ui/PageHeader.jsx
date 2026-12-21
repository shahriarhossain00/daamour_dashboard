import { Link } from "react-router";

export default function PageHeader({ section, actions }) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#E4E4E7] bg-white px-4 py-5 md:flex-row md:items-end md:justify-between md:px-8">
      <div className="flex flex-col gap-2">
        <nav className="flex items-center gap-2 text-xs text-[#71717A]">
          <Link to="/dashboard" className="hover:text-[#3B0A1E]">
            Dashboard
          </Link>
          <span>/</span>
          <span>{section.group}</span>
        </nav>
        <h1 className="text-2xl font-semibold text-[#18181B]">{section.title}</h1>
        <p className="text-sm text-[#71717A]">{section.description}</p>
      </div>
      {actions}
    </div>
  );
}
