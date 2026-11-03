process.env.NODE_ENV ||= "test";
process.env.DATABASE_URL ||= "postgresql://postgres:postgres@127.0.0.1:5432/invoicing_test";
process.env.JWT_SECRET ||= "test-only-secret-that-is-not-used-in-production";
process.env.GENERATE_OPENAPI ||= "true";
