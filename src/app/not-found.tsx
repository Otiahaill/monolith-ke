import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap section">
      <h1>This piece is not in the catalogue.</h1>
      <p className="muted">It may have been removed from the studio list.</p>
      <Link className="btn" href="/">
        Return to the storefront
      </Link>
    </main>
  );
}
