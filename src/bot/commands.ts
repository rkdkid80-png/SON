import {
 SlashCommandBuilder,EmbedBuilder,AttachmentBuilder,ActionRowBuilder,ButtonBuilder,ButtonStyle,
 type ChatInputCommandInteraction,type ButtonInteraction,type Client
} from 'discord.js';
import {generateSkin,generateRandomSkin,validateSkin,type SkinModel,type SkinStyle,type SkinTheme} from '../minecraft/skin.js';
import {validatePhoto} from '../security/uploads.js';
import {config} from '../config.js';

const styles=['classic','anime','cartoon','realistic','pvp','hoodie','medieval','futuristic','casual','fantasy'] as const;
const styleChoices=styles.map(v=>({name:v,value:v}));
const modelChoices=[{name:'Steve',value:'steve'},{name:'Alex',value:'alex'}];
const themes=[
 {name:'Nether Knight',value:'nether_knight'},{name:'Ender Assassin',value:'ender_assassin'},{name:'Frost Guardian',value:'frost_guardian'},{name:'Emerald Warrior',value:'emerald_warrior'},{name:'Ocean Ranger',value:'ocean_ranger'},{name:'Cyber Void',value:'cyber_void'},{name:'Royal Champion',value:'royal_champion'},{name:'Red PvP',value:'red_pvp'},{name:'Shadow Ninja',value:'shadow_ninja'},{name:'Sunset Warrior',value:'sunset_warrior'},{name:'Astral Archon',value:'astral_archon'},{name:'Prism Wraith',value:'prism_wraith'},{name:'Lunar Sentinel',value:'lunar_sentinel'},{name:'Storm Circuit',value:'storm_circuit'},{name:'Magma Scholar',value:'magma_scholar'},{name:'Mossbound',value:'mossbound'},{name:'Crystal Nomad',value:'crystal_nomad'},{name:'Void Cartographer',value:'void_cartographer'},{name:'Solar Vanguard',value:'solar_vanguard'},{name:'Glacier Rogue',value:'glacier_rogue'}
] as const;

const footer=(embed:EmbedBuilder)=>embed.setFooter({text:'SKINOVA • MADE BY SINAN'}).setTimestamp();
const isOwner=(id:string)=>Boolean(config.OWNER_DISCORD_ID)&&id===config.OWNER_DISCORD_ID;
const formatUptime=(seconds:number)=>{const d=Math.floor(seconds/86400),h=Math.floor(seconds%86400/3600),m=Math.floor(seconds%3600/60);return [d?d+'d':null,h?h+'h':null,m+'m'].filter(Boolean).join(' ');};

function adminEmbed(client:Client){
 return footer(new EmbedBuilder().setColor(0x9b6bff).setAuthor({name:'SKINOVA  /  PRIVATE CONTROL CENTER'}).setTitle('Owner Console').setDescription('Welcome to your private studio controls. This panel is visible only to the configured owner.\n\n**MADE BY SINAN**  ·  SKINOVA management interface').addFields(
  {name:'🟢 LIVE STATUS',value:'Bot: **Online**\nGateway: **Connected**\nLatency: **'+(Number.isFinite(client.ws.ping)?Math.round(client.ws.ping)+' ms':'Checking')+'**',inline:true},
  {name:'⚙️ RUNTIME',value:'Uptime: **'+formatUptime(process.uptime())+'**\nServers: **'+client.guilds.cache.size+'**\nNode: **'+process.version+'**',inline:true},
  {name:'✨ STUDIO FEATURES',value:'Photo conversion · Original skin themes · 3D web preview · Pixel Lab',inline:false},
  {name:'🔐 SECURITY',value:'Owner-only access is checked again for every button. These controls do not change server roles, permissions or member data.',inline:false}
 ).setThumbnail('https://raw.githubusercontent.com/rkdkid80-png/SON/main/dashboard/public/skinova-logo.svg'));
}
function adminButtons(){
 return [new ActionRowBuilder<ButtonBuilder>().addComponents(
  new ButtonBuilder().setCustomId('skinova_admin:refresh').setLabel('Refresh status').setEmoji('🔄').setStyle(ButtonStyle.Primary),
  new ButtonBuilder().setCustomId('skinova_admin:celebrate').setLabel('Celebrate').setEmoji('🎉').setStyle(ButtonStyle.Success),
  new ButtonBuilder().setCustomId('skinova_admin:prank').setLabel('Fun alert').setEmoji('✨').setStyle(ButtonStyle.Secondary)
 )];
}

export const commands=[
 new SlashCommandBuilder().setName('convert').setDescription('Turn a photo into a Minecraft skin').addAttachmentOption(o=>o.setName('photo').setDescription('Clear, front-facing photo (JPG, PNG or WEBP)').setRequired(true)).addStringOption(o=>o.setName('style').setDescription('Visual style').addChoices(...styleChoices)).addStringOption(o=>o.setName('model').setDescription('Arm model').addChoices(...modelChoices)),
 new SlashCommandBuilder().setName('quickconvert').setDescription('Quick photo-to-skin conversion').addAttachmentOption(o=>o.setName('photo').setDescription('Photo').setRequired(true)),
 new SlashCommandBuilder().setName('randomskin').setDescription('Generate an original themed Minecraft skin').addStringOption(o=>o.setName('theme').setDescription('Choose an original SKINOVA theme').addChoices(...themes)).addStringOption(o=>o.setName('style').setDescription('Skin style').addChoices(...styleChoices)).addStringOption(o=>o.setName('model').setDescription('Arm model').addChoices(...modelChoices)),
 new SlashCommandBuilder().setName('legend').setDescription('Generate an original SKINOVA legend skin').addStringOption(o=>o.setName('theme').setDescription('Choose an original legend archetype').setRequired(true).addChoices(...themes)).addStringOption(o=>o.setName('model').setDescription('Arm model').addChoices(...modelChoices)),
 new SlashCommandBuilder().setName('steve').setDescription('Generate a random classic-arm skin').addStringOption(o=>o.setName('style').setDescription('Skin style').addChoices(...styleChoices)),
 new SlashCommandBuilder().setName('alex').setDescription('Generate a random slim-arm skin').addStringOption(o=>o.setName('style').setDescription('Skin style').addChoices(...styleChoices)),
 new SlashCommandBuilder().setName('skininfo').setDescription('Inspect a Minecraft skin PNG').addAttachmentOption(o=>o.setName('skin').setDescription('64x64 Minecraft skin PNG').setRequired(true)),
 new SlashCommandBuilder().setName('about').setDescription('About SKINOVA'),
 new SlashCommandBuilder().setName('privacy').setDescription('Explain how SKINOVA handles uploads'),
 new SlashCommandBuilder().setName('help').setDescription('Show SKINOVA commands'),
 new SlashCommandBuilder().setName('admin').setDescription('Open the private SKINOVA owner console')
];

async function sendSkin(i:ChatInputCommandInteraction,skin:Buffer,title:string,description:string){
 const embed=footer(new EmbedBuilder().setColor(0x9b6bff).setAuthor({name:'SKINOVA  •  MINECRAFT SKIN STUDIO'}).setTitle(title).setDescription(description).setImage('attachment://skinova.png').addFields({name:'TEXTURE',value:'64 × 64 PNG',inline:true},{name:'READY TO USE',value:'Download and upload in your Minecraft profile.',inline:true}));
 await i.editReply({embeds:[embed],files:[new AttachmentBuilder(skin,{name:'skinova.png'})],components:[]});
}

export async function runCommand(i:ChatInputCommandInteraction,client:Client){
 if(i.commandName==='admin'){
  if(!isOwner(i.user.id)){await i.reply({content:'🔒 This private SKINOVA console is available only to its configured owner. · Made by Sinan',ephemeral:true});return;}
  await i.reply({embeds:[adminEmbed(client)],components:adminButtons(),ephemeral:true});return;
 }
 if(i.commandName==='help'){
  const embed=footer(new EmbedBuilder().setColor(0x9b6bff).setAuthor({name:'SKINOVA  •  YOUR MINECRAFT SKIN STUDIO'}).setTitle('Command Center').setDescription('Create, customize and inspect Minecraft skins — right inside Discord.').addFields(
   {name:'📸 PHOTO CONVERSION',value:'`/convert` — photo-to-skin\n`/quickconvert` — quick conversion'},
   {name:'⚔️ ORIGINAL SKIN GENERATOR',value:'`/randomskin` — 20 original themes\n`/legend` — SKINOVA original designs\n`/steve` — classic arm model\n`/alex` — slim arm model'},
   {name:'🧰 SKIN TOOLS',value:'`/skininfo` — inspect a skin PNG\n`/about` — about SKINOVA\n`/privacy` — upload handling'},
   {name:'🔐 OWNER',value:'`/admin` — private owner console'}
  ));
  await i.reply({embeds:[embed]});return;
 }
 if(i.commandName==='about'){
  await i.reply({ephemeral:true,embeds:[footer(new EmbedBuilder().setColor(0x8b5cf6).setTitle('About SKINOVA').setDescription('SKINOVA creates 64×64 Minecraft skin textures using image processing, sampled colours and original themed designs. Photo conversion is an approximation, not generative AI, so exact likeness is not guaranteed.\n\n**Your photo. Your Minecraft skin. Made by Sinan.**'))]});return;
 }
 if(i.commandName==='privacy'){
  await i.reply({ephemeral:true,embeds:[footer(new EmbedBuilder().setColor(0x8b5cf6).setTitle('SKINOVA Privacy').setDescription('Source photos are processed in memory and are not intentionally saved by the bot. Generated skin textures are returned as Discord attachments. Avoid uploading sensitive photographs.\n\n**SKINOVA · Made by Sinan**'))]});return;
 }
 if(i.commandName==='skininfo'){
  await i.deferReply({ephemeral:true});
  try{
   const a=i.options.getAttachment('skin',true);if(a.size>2*1024*1024)throw Error('Skin file is too large.');
   const r=await fetch(a.url);if(!r.ok)throw Error('Could not download attachment.');
   const b=Buffer.from(await r.arrayBuffer());const info=await validateSkin(b);
   await i.editReply({embeds:[footer(new EmbedBuilder().setColor(0x8b5cf6).setTitle('Skin information').setDescription('Dimensions: **64 × 64**\nFormat: **PNG**\nAlpha channel: **'+(info.hasAlpha?'Transparent pixels present':'No transparent pixels')+'**\nTexture data: **Valid RGBA**\n\nSKINOVA · Made by Sinan'))]});
  }catch(e){await i.editReply({content:(e instanceof Error?e.message:'Invalid skin file.')+' · Made by Sinan'});}
  return;
 }
 await i.deferReply();
 try{
  if(['randomskin','legend','steve','alex'].includes(i.commandName)){
   const style=(i.options.getString('style')??'classic') as SkinStyle;
   const model:SkinModel=i.commandName==='alex'?'alex':i.commandName==='steve'?'steve':(i.options.getString('model')==='alex'?'alex':'steve');
   const theme=(i.options.getString('theme')??undefined) as SkinTheme|undefined;
   const skin=await generateRandomSkin(style,model,theme);
   const label=themes.find(t=>t.value===theme)?.name??'Random original design';
   await sendSkin(i,skin,'SKINOVA — '+(i.commandName==='legend'?'LEGEND SKIN':'RANDOM SKIN'),`Original SKINOVA design: **${label}** · ${style} style · ${model} model.\n\n**Made by Sinan.**`);return;
  }
  const a=i.options.getAttachment('photo',true);
  if(a.size>config.MAX_UPLOAD_MB*1048576)throw Error('Photo exceeds upload limit.');
  const r=await fetch(a.url);if(!r.ok)throw Error('Could not download Discord attachment.');
  const photo=Buffer.from(await r.arrayBuffer());await validatePhoto(photo,a.contentType??'',config.MAX_UPLOAD_MB*1048576);
  const style=(i.options.getString('style')??'classic') as SkinStyle;const model=(i.options.getString('model')??'steve') as SkinModel;
  const skin=await generateSkin(photo,style,model);
  await sendSkin(i,skin,'SKINOVA — CONVERSION COMPLETE',`Photo-colour sampled 64×64 skin · ${style} · ${model}. A clear, front-facing, well-lit portrait gives the best approximation; exact likeness is not guaranteed.\n\n**Made by Sinan.**`);
 }catch(e){await i.editReply({content:'Conversion failed: '+(e instanceof Error?e.message:'Unexpected error')+' · Made by Sinan'});}
}

export async function runAdminButton(i:ButtonInteraction,client:Client){
 if(!i.customId.startsWith('skinova_admin:'))return;
 if(!isOwner(i.user.id)){await i.reply({content:'🔒 Owner verification failed. · Made by Sinan',ephemeral:true});return;}
 const action=i.customId.split(':')[1];
 if(action==='refresh'){await i.update({embeds:[adminEmbed(client)],components:adminButtons()});return;}
 if(action==='celebrate'){
  const embed=footer(new EmbedBuilder().setColor(0x36c98f).setTitle('🎉 SKINOVA CREATOR MODE').setDescription('A little celebration for the person behind the studio.\n\n**MADE BY SINAN** · Keep creating.'));
  await i.update({embeds:[embed],components:adminButtons()});return;
 }
 if(action==='prank'){
  const embed=footer(new EmbedBuilder().setColor(0xa879ff).setTitle('✨ STYLE OVERLOAD DETECTED').setDescription('System alert: too much creativity detected.\n\nJust kidding — no server settings or member data were changed.\n\n**SKINOVA · Made by Sinan**'));
  await i.update({embeds:[embed],components:adminButtons()});
 }
}
