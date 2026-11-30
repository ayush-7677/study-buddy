import Link from "next/link";
import Navbar from "@/components/navbar";

export default function Home() {
  return (
    
    
    <div>
      
      <Navbar />
      <h1>this is for navigation bar</h1>

      <h1>DSA Study Buddy</h1>

      <Link href="/dashboard">Go to Dashboard</Link>
      <br />
      <Link href="/assistant">Go to assistant</Link>
      <br />
      <Link href="/problems">Go to problems</Link>
      <br />
      <Link href="/profile">Go to profile</Link>
    </div>
  );
}




  