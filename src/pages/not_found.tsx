import { Link } from "react-router";

type NotFoundPageProps = {
  message?: string;
};
 
export default function NotFoundPage({
  message = "The page you are looking for does not exist or has been moved.",
}: NotFoundPageProps) {
  return (
    <div className="mx-auto max-w-xl py-12">
      <div className="card bg-base-100 bg-linear-to-br from-primary/5 to-primary/20">
        <div className="card-body items-center px-6 py-12 text-center">
          <p className="text-7xl font-bold tracking-tight text-secondary md:text-8xl">
            404
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
            Page not found
          </h1>
 
          <div className="my-4 h-px w-48 bg-base-300" />
 
          <p className="max-w-md text-base text-base-content/70">{message}</p>
 
          <Link to="/" className="btn btn-primary group mt-6">
            <span
              aria-hidden="true"
              className="transition group-hover:-translate-x-0.5"
            >
              ←
            </span>
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
