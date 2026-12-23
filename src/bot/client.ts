import {Client,Events,GatewayIntentBits} from 'discord.js';
import {config} from '../config.js';
import {runCommand,runAdminButton} from './commands.js';

export async function startBot(){
 if(!config.DISCORD_TOKEN)return;
 const c=new Client({intents:[GatewayIntentBits.Guilds]});
 c.once(Events.ClientReady,u=>console.log('SKINOVA ready: '+u.user.tag+' · Made by Sinan'));
 c.on(Events.InteractionCreate,async i=>{
  try{
   if(i.isChatInputCommand()){await runCommand(i,c);return;}
   if(i.isButton()&&i.customId.startsWith('skinova_admin:')){await runAdminButton(i,c);return;}
  }catch(e){
   console.error('SKINOVA interaction error:',e);
   if(i.isRepliable()){
    const message='SKINOVA could not complete that action. Please try again. · Made by Sinan';
    if(i.deferred||i.replied)await i.followUp({content:message,ephemeral:true}).catch(()=>{});
    else await i.reply({content:message,ephemeral:true}).catch(()=>{});
   }
  }
 });
 await c.login(config.DISCORD_TOKEN);
}
