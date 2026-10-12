export type WebResponseHeader = Readonly<{
  key: string;
  value: string;
}>;

const PRODUCTION_CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "media-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
  "upgrade-insecure-requests",
].join("; ");

const COMMON_SECURITY_HEADERS: WebResponseHeader[] = [
  {
    key: "Permissions-Policy",
    value: "camera=(), geolocation=(), microphone=(), payment=(), usb=()",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
];

const PRODUCTION_ONLY_SECURITY_HEADERS: WebResponseHeader[] = [
  {
    key: "Content-Security-Policy",
    value: PRODUCTION_CONTENT_SECURITY_POLICY,
  },
  {
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin",
  },
  {
    key: "Cross-Origin-Resource-Policy",
    value: "same-origin",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000",
  },
];

export function buildWebSecurityHeaders(
  environment: string | undefined = process.env.NODE_ENV,
): WebResponseHeader[] {
  return environment === "production"
    ? [...COMMON_SECURITY_HEADERS, ...PRODUCTION_ONLY_SECURITY_HEADERS]
    : [...COMMON_SECURITY_HEADERS];
}
