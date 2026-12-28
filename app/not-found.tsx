import { Footer } from "@/components/store/Footer";
import { Navbar } from "@/components/store/Navbar";
import { NotFoundMessage } from "@/components/store/NotFoundMessage";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <NotFoundMessage />
      </main>
      <Footer />
    </div>
  );
}
