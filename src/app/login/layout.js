import HeaderLogReg from "@/components/Layout/HeaderLogReg";

export default function AdminLoginLayout({ children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f9fafb] text-gray-800">
      <HeaderLogReg/>
      {children}
    </div>
  );
}