/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      // La dirección anterior de Vercel lleva al dominio propio, a la misma página.
      {
        source: "/:ruta*",
        has: [{ type: "host", value: "telekinesisiot.vercel.app" }],
        destination: "https://www.telekinesisiot.site/:ruta*",
        permanent: true,
      },
      // El sitio vive en /es y /en; la raíz va a español.
      { source: "/", destination: "/es", permanent: false },
    ];
  },
};

export default nextConfig;
