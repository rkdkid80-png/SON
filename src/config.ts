import 'dotenv/config';
import { z } from 'zod';
export const config=z.object({
 DISCORD_TOKEN:z.string().default(''),
 DISCORD_CLIENT_ID:z.string().default(''),
 DISCORD_GUILD_ID:z.string().optional(),
 OWNER_DISCORD_ID:z.string().default(''),
 PORT:z.coerce.number().default(3000),
 DATA_DIR:z.string().default('./data'),
 MAX_UPLOAD_MB:z.coerce.number().int().min(1).max(20).default(8)
}).parse(process.env);
