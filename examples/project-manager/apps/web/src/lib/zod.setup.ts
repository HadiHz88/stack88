import { z } from 'zod';

// Prevents Zod 4 from probing `new Function` under a strict `script-src 'self'` CSP.
z.config({ jitless: true });
