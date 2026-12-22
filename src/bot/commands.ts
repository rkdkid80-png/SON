import {SlashCommandBuilder,EmbedBuilder,AttachmentBuilder,ActionRowBuilder,ButtonBuilder,ButtonStyle,type ChatInputCommandInteraction} from 'discord.js';
import {generateSkin,generateRandomSkin,validateSkin,type SkinModel,type SkinStyle,type SkinTheme} from '../minecraft/skin.js';
import {validatePhoto} from '../security/uploads.js';
import {config} from '../config.js';

const styles=['classic','anime','cartoon','realistic','pvp','hoodie','medieval','futuristic','casual','fantasy'] as const;
const styleChoices=styles.map(v=>({name:v,value:v}));
const modelChoices=[{name:'Steve',value:'steve'},{name:'Alex',value:'alex'}];
const themes=[
 {name:'Wemmbu-inspired',value:'wemmbu'},{name:'FlameFrags-inspired',value:'flamefrags'},
 {name:'Technoblade-inspired',value:'technoblade'},{name:'Dream-inspired',value:'dream'},
 {name:'Fruitberries-inspired',value:'fruitberries'},{name:'ClownPierce-inspired',value:'clownpierce'},
 {name:'Purpled-inspired',value:'purpled'},{name:'Rekrap-inspired',value:'rekrap'},
 {name:'Camman18-inspired',value:'camman18'},{name:'Minute Tech-inspired',value:'minute_tech'},
 {name:'Nether Knight',value:'nether_knight'},{name:'Ender Assassin',value:'ender_assassin'},
 {name:'Frost Guardian',value:'frost_guardian'},{name:'Emerald Warrior',value:'emerald_warrior'},
 {name:'Ocean Ranger',value:'ocean_ranger'},{name:'Cyber Void',value:'cyber_void'},
 {name:'Royal Champion',value:'royal_champion'},{name:'Red PvP',value:'red_pvp'},
 {name:'Shadow Ninja',value:'shadow_ninja'},{name:'Sunset Warrior',value:'sunset_warrior'}
] as const;
export const commands=[
 new SlashCommandBuilder().setName('convert').setDescription('Create a detailed Minecraft skin from a photo').addAttachmentOption(o=>o.setName('photo').setDescription('Clear portrait or full-body photo (JPG, PNG, WEBP)').setRequired(true)).addStringOption(o=>o.setName('style').setDescription('Visual style').addChoices(...styleChoices)).addStringOption(o=>o.setName('model').setDescription('Arm model').addChoices(...modelChoices)),
 new SlashCommandBuilder().setName('quickconvert').setDescription('Quick photo-to-skin conversion').addAttachmentOption(o=>o.setName('photo').setDescription('Photo').setRequired(true)),
 new SlashCommandBuilder().setName('randomskin').setDescription('Generate a random themed Minecraft skin').addStringOption(o=>o.setName('theme').setDescription('Choose a creator-inspired or fantasy theme').addChoices(...themes)).addStringOption(o=>o.setName('style').setDescription('Skin style').addChoices(...styleChoices)).addStringOption(o=>o.setName('model').setDescription('Arm model').addChoices(...modelChoices)),
 new SlashCommandBuilder().setName('legend').setDescription('Generate a creator-inspired legend skin').addStringOption(o=>o.setName('theme').setDescription('Choose a legend theme').setRequired(true).addChoices(...themes)).addStringOption(o=>o.setName('model').setDescription('Arm model').addChoices(...modelChoices)),
 new SlashCommandBuilder().setName('steve').setDescription('Generate a random classic-arm skin').addStringOption(o=>o.setName('style').setDescription('Skin style').addChoices(...styleChoices)),
 new SlashCommandBuilder().setName('alex').setDescription('Generate a random slim-arm skin').addStringOption(o=>o.setName('style').setDescription('Skin style').addChoices(...styleChoices)),
 new SlashCommandBuilder().setName('skininfo').setDescription('Inspect a Minecraft skin PNG').addAttachmentOption(o=>o.setName('skin').setDescription('64x64 Minecraft skin PNG').setRequired(true)),
 new SlashCommandBuilder().setName('about').setDescription('About SKINOVA'),
 new SlashCommandBuilder().setName('privacy').setDescription('Explain how SKINOVA handles uploads'),
 new SlashCommandBuilder().setName('help').setDescription('Show SKINOVA commands')
];
async function sendSkin(i:ChatInputCommandInteraction,skin:Buffer,title:string,description:string){
 const embed=new EmbedBuilder().setColor(0x9b6bff).setAuthor({name:'SKINOVA  •  MINECRAFT SKIN STUDIO'}).setTitle(title).setDescription(description).setImage('attachment://skinova.png').addFields({name:'TEXTURE',value:'64 × 64 PNG',inline:true},{name:'READY TO USE',value:'Download and upload in your Minecraft profile.',inline:true}).setFooter({text:'Made by Sinan  •  Your photo. Your Minecraft skin.'}).setTimestamp();
 const row=new ActionRowBuilder<ButtonBuilder>().addComponents(new ButtonBuilder().setLabel('Source code').setStyle(ButtonStyle.Link).setURL('https://github.com/rkdkid80-png/SON'));
 await i.editReply({embeds:[embed],files:[new AttachmentBuilder(skin,{name:'skinova.png'})],components:[row]});
}
export async function runCommand(i:ChatInputCommandInteraction){
 if(i.commandName==='help'){
  const embed=new EmbedBuilder().setColor(0x9b6bff).setAuthor({name:'SKINOVA  •  YOUR MINECRAFT SKIN STUDIO'}).setTitle('Command Center').setDescription('Create, customize and inspect Minecraft skins — right inside Discord.').addFields(
   {name:'PHOTO CONVERSION',value:'\`/convert\` — detailed photo-to-skin\\n\`/quickconvert\` — fast conversion'},
   {name:'SKIN GENERATOR',value:'\`/randomskin\` — choose from 20 themes\\n\`/legend\` — creator-inspired theme picker\\n\`/steve\` — classic arm model\\n\`/alex\` — slim arm model'},
   {name:'SKIN TOOLS',value:'\`/skininfo\` — inspect a skin PNG\\n\`/about\` — about SKINOVA\\n\`/privacy\` — upload handling'}
  ).setFooter({text:'SKINOVA • Built by Sinan'}).setTimestamp();
  const row=new ActionRowBuilder<ButtonBuilder>().addComponents(new ButtonBuilder().setLabel('GitHub').setStyle(ButtonStyle.Link).setURL('https://github.com/rkdkid80-png/SON'));
  await i.reply({embeds:[embed],components:[row]});return;
 }
 if(i.commandName==='about'){await i.reply({ephemeral:true,embeds:[new EmbedBuilder().setColor(0x8b5cf6).setTitle('About SKINOVA').setDescription('SKINOVA creates 64×64 Minecraft skin textures with photo-derived colour and texture sampling, plus themed original random skins. The photo converter is local image processing, not generative AI.')]});return;}
 if(i.commandName==='privacy'){await i.reply({ephemeral:true,embeds:[new EmbedBuilder().setColor(0x8b5cf6).setDescription('Source photos are processed in memory and are not intentionally saved by the bot. Generated skin textures are returned as Discord attachments. Avoid uploading sensitive photographs.')]});return;}
 if(i.commandName==='skininfo'){
  await i.deferReply({ephemeral:true});
  try{const a=i.options.getAttachment('skin',true);if(a.size>2*1024*1024)throw Error('Skin file is too large.');const r=await fetch(a.url);if(!r.ok)throw Error('Could not download attachment.');const b=Buffer.from(await r.arrayBuffer());const info=await validateSkin(b);await i.editReply({embeds:[new EmbedBuilder().setColor(0x8b5cf6).setTitle('Skin information').setDescription('Dimensions: **64 × 64**\nFormat: **PNG**\nAlpha channel: **'+(info.hasAlpha?'Transparent pixels present':'No transparent pixels')+'**\nTexture data: **Valid RGBA**')]});}catch(e){await i.editReply({content:e instanceof Error?e.message:'Invalid skin file.'});}return;
 }
 await i.deferReply();
 try{
  if(['randomskin','legend','steve','alex'].includes(i.commandName)){
   const style=(i.options.getString('style')??'classic') as SkinStyle;
   const model:SkinModel=i.commandName==='alex'?'alex':i.commandName==='steve'?'steve':(i.options.getString('model')==='alex'?'alex':'steve');
   const theme=(i.options.getString('theme')??undefined) as SkinTheme|undefined;
   const skin=await generateRandomSkin(style,model,theme);
   const label=themes.find(t=>t.value===theme)?.name??'Random legend';
   await sendSkin(i,skin,'SKINOVA — '+(i.commandName==='legend'?'LEGEND SKIN':'RANDOM SKIN'),`Original fan-inspired theme: **${label}** · ${style} style · ${model} model`);return;
  }
  const a=i.options.getAttachment('photo',true);
  if(a.size>config.MAX_UPLOAD_MB*1048576)throw Error('Photo exceeds upload limit.');
  const r=await fetch(a.url);if(!r.ok)throw Error('Could not download Discord attachment.');
  const photo=Buffer.from(await r.arrayBuffer());
  await validatePhoto(photo,a.contentType??'',config.MAX_UPLOAD_MB*1048576);
  const style=(i.options.getString('style')??'classic') as SkinStyle;
  const model=(i.options.getString('model')??'steve') as SkinModel;
  const skin=await generateSkin(photo,style,model);
  await sendSkin(i,skin,'SKINOVA — CONVERSION COMPLETE',`Photo-textured 64×64 skin · ${style} · ${model}. Best results: use a clear, front-facing portrait with good lighting.`);
 }catch(e){await i.editReply({content:'Conversion failed: '+(e instanceof Error?e.message:'Unexpected error')});}
}
