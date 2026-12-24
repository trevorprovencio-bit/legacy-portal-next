// Phone screens are shown in a phone-sized column on wide screens.
export default function PhoneLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="phone min-h-screen bg-[#e9ebf0] sm:py-8">
      <main className="phone-main mx-auto min-h-screen max-w-[390px] overflow-clip bg-panel sm:min-h-[844px] sm:rounded-[40px] sm:shadow-[0_30px_80px_rgba(23,26,51,0.18)]">{children}</main>
    </div>
  );
}
