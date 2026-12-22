import {REST,Routes} from 'discord.js';
import {config} from '../config.js';
import {commands} from './commands.js';

if(!config.DISCORD_TOKEN||!config.DISCORD_CLIENT_ID) {
 throw new Error('Missing DISCORD_TOKEN or DISCORD_CLIENT_ID. Add both in your host environment variables.');
}
const rest=new REST({version:'10'}).setToken(config.DISCORD_TOKEN);
const route=config.DISCORD_GUILD_ID
 ? Routes.applicationGuildCommands(config.DISCORD_CLIENT_ID,config.DISCORD_GUILD_ID)
 : Routes.applicationCommands(config.DISCORD_CLIENT_ID);
const scope=config.DISCORD_GUILD_ID?'this server (guild commands)':'globally (global commands may take time to appear)';
console.log('Registering '+commands.length+' SKINOVA slash commands '+scope+'...');
console.log('Commands: '+commands.map(c=>'/'+c.name).join(', '));
try {
 const result=await rest.put(route,{body:commands.map(c=>c.toJSON())});
 if(!Array.isArray(result)) throw new Error('Discord returned an unexpected command registration response.');
 const names=result.map((c:any)=>'/'+c.name);
 console.log('Discord confirmed '+names.length+' commands: '+names.join(', '));
 if(!names.includes('/legend')) throw new Error('Discord did not confirm /legend. Check DISCORD_CLIENT_ID and DISCORD_GUILD_ID.');
 console.log('SUCCESS: /legend is registered for '+scope+'.');
} catch(error) {
 console.error('Slash-command registration failed:',error);
 throw error;
}
