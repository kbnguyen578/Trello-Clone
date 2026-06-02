import Navbar from "@/components/navbar";
// mainly UI without functionality
export default function Home() {
  return (
    // min heigh screen, responsive with screen 
    //gradient background, from blue to white to purple, diagonal
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Navbar />
    </div>
  );
}
