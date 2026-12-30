import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap grid min-h-[70vh] place-content-center justify-items-center pt-24 text-center">
      <h1 className="text-section">That page is not on the menu</h1>
      <p className="mt-2 text-stone">The link may be old. Everything we serve is one tap away.</p>
      <Link href="/menu" className="btn-primary mt-6">See the menu</Link>
    </div>
  );
}
