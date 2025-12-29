// This file ensures the favicon is set for all routes in the app directory.
// Place your cloudhost-logo.png in the public/ directory for best results.
export default function Head() {
  return (
    <>
      <title>CloudHost</title>
      <link rel="icon" href="/cloudhost-logo.png" />
    </>
  );
}
