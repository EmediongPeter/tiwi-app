/** @type {import('next').NextConfig} */
const nextConfig = {
    transpilePackages: ['@repo/ui', '@tiwi/swap', '@tiwi/types', '@tiwi/utils'],
};

export default nextConfig;