import 'dotenv/config';
import { z } from 'zod';
export const config=z.object({
 DISCORD_TOKEN:z.string().default(''),
 DISCORD_CLIENT_ID:z.string().default(''),
 DISCORD_GUILD_ID:z.string().optional(),
 OWNER_DISCORD_ID:z.string().regex(/^\d{17,20}$/).optional(),
 ADMIN_PASSWORD:z.string().min(12).optional(),
 PORT:z.coerce.number().default(3000),
 DATA_DIR:z.string().default('./data'),
 MAX_UPLOAD_MB:z.coerce.number().int().min(1).max(20).default(8)
}).parse(process.env);
