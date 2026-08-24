import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  
  // Agregamos la IP de tu red para habilitar el acceso desde el teléfono y la tablet
  allowedDevOrigins: ["192.168.56.1","192.168.1.110", "localhost"],
};

export default nextConfig;