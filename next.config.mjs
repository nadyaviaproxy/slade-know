const isGithubPages = process.env.GITHUB_ACTIONS === 'true';

const nextConfig = {
  ...(isGithubPages
    ? {
        output: 'export',
        basePath: '/slade-know',
        assetPrefix: '/slade-know/',
        trailingSlash: true,
      }
    : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: isGithubPages ? '/slade-know' : '',
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
