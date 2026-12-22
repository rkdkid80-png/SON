import {SlashCommandBuilder,EmbedBuilder,AttachmentBuilder,type ChatInputCommandInteraction} from 'discord.js';
import {generateSkin,generateRandomSkin,validateSkin,type SkinModel,type SkinStyle} from '../minecraft/skin.js';
import {validatePhoto} from '../security/uploads.js';
import {config} from '../config.js';

const styles=['classic','anime','cartoon','realistic','pvp','hoodie','medieval','futuristic','casual','fantasy'] as const;
const styleChoices=styles.map(v=>({name:v,value:v}));
const modelChoices=[{name:'Steve',value:'steve'},{name:'Alex',value:'alex'}];
export const commands=[
 new SlashCommandBuilder().setName('convert').setDescription('Convert a photo into a Minecraft skin').addAttachmentOption(o=>o.setName('photo').setDescription('JPG, PNG or WEBP').setRequired(true)).addStringOption(o=>o.setName('style').setDescription('Skin style').addChoices(...styleChoices)).addStringOption(o=>o.setName('model').setDescription('Arm model').addChoices(...modelChoices)),
 new SlashCommandBuilder().setName('quickconvert').setDescription('Quickly convert a photo using default settings').addAttachmentOption(o=>o.setName('photo').setDescription('Photo').setRequired(true)),
 new SlashCommandBuilder().setName('randomskin').setDescription('Generate an original random Minecraft skin').addStringOption(o=>o.setName('style').setDescription('Skin style').addChoices(...styleChoices)).addStringOption(o=>o.setName('model').setDescription('Arm model').addChoices(...modelChoices)),
 new SlashCommandBuilder().setName('steve').setDescription('Generate a random classic-arm skin').addStringOption(o=>o.setName('style').setDescription('Skin style').addChoices(...styleChoices)),
 new SlashCommandBuilder().setName('alex').setDescription('Generate a random slim-arm skin').addStringOption(o=>o.setName('style').setDescription('Skin style').addChoices(...styleChoices)),
 new SlashCommandBuilder().setName('skininfo').setDescription('Inspect a Minecraft skin PNG').addAttachmentOption(o=>o.setName('skin').setDescription('64x64 Minecraft skin PNG').setRequired(true)),
 new SlashCommandBuilder().setName('about').setDescription('About SKINOVA'),
 new SlashCommandBuilder().setName('privacy').setDescription('Explain how SKINOVA handles uploads'),
 new SlashCommandBuilder().setName('help').setDescription('Show SKINOVA commands')
];
async function sendSkin(i:ChatInputCommandInteraction,skin:Buffer,title:string,description:string){
 await i.editReply({embeds:[new EmbedBuilder().setColor(0x8b5cf6).setTitle(title).setDescription(description).setImage('attachment://skinova.png')],files:[new AttachmentBuilder(skin,{name:'skinova.png'})]});
}
export async function runCommand(i:ChatInputCommandInteraction){
 if(i.commandName==='help'){
  await i.reply({ephemeral:true,embeds:[new EmbedBuilder().setColor(0x8b5cf6).setTitle('SKINOVA').setDescription('YOUR PHOTO. YOUR MINECRAFT SKIN.\n\n**Photo:** /convert, /quickconvert\n**Create:** /randomskin, /steve, /alex\n**Tools:** /skininfo\n**Info:** /about, /privacy')]});return;
 }
 if(i.commandName==='about'){await i.reply({ephemeral:true,embeds:[new EmbedBuilder().setColor(0x8b5cf6).setTitle('About SKINOVA').setDescription('SKINOVA creates 64×64 Minecraft skin textures from uploaded photos using local pixel-art synthesis. The current converter is a basic color-sampling engine, not a generative AI model.')]});return;}
 if(i.commandName==='privacy'){await i.reply({ephemeral:true,embeds:[new EmbedBuilder().setColor(0x8b5cf6).setTitle('Privacy').setDescription('Source photos are processed in memory and are not intentionally saved by the bot. Generated skin textures are returned as Discord attachments. Avoid uploading sensitive photographs.')]});return;}
 if(i.commandName==='skininfo'){
  await i.deferReply({ephemeral:true});
  try{const a=i.options.getAttachment('skin',true);if(a.size>2*1024*1024)throw Error('Skin file is too large.');const r=await fetch(a.url);if(!r.ok)throw Error('Could not download attachment.');const b=Buffer.from(await r.arrayBuffer());const info=await validateSkin(b);await i.editReply({embeds:[new EmbedBuilder().setColor(0x8b5cf6).setTitle('Skin information').setDescription('Dimensions: **64 × 64**\nFormat: **PNG**\nAlpha channel: **'+(info.hasAlpha?'Transparent pixels present':'No transparent pixels')+'**\nTexture data: **Valid RGBA**')]});}catch(e){await i.editReply({content:e instanceof Error?e.message:'Invalid skin file.'});}return;
 }
 await i.deferReply();
 try{
  if(['randomskin','steve','alex'].includes(i.commandName)){
   const style=(i.options.getString('style')??'classic') as SkinStyle;
   const model:SkinModel=i.commandName==='alex'?'alex':i.commandName==='steve'?'steve':(i.options.getString('model')==='alex'?'alex':'steve');
   const skin=await generateRandomSkin(style,model);
   await sendSkin(i,skin,'SKINOVA — RANDOM SKIN',`Original generated texture · ${style} style · ${model} model`);return;
  }
  const a=i.options.getAttachment('photo',true);
  if(a.size>config.MAX_UPLOAD_MB*1048576)throw Error('Photo exceeds upload limit.');
  const r=await fetch(a.url);if(!r.ok)throw Error('Could not download Discord attachment.');
  const photo=Buffer.from(await r.arrayBuffer());
  await validatePhoto(photo,a.contentType??'',config.MAX_UPLOAD_MB*1048576);
  const style=(i.options.getString('style')??'classic') as SkinStyle;
  const model=(i.options.getString('model')??'steve') as SkinModel;
  const skin=await generateSkin(photo,style,model);
  await sendSkin(i,skin,'SKINOVA — CONVERSION COMPLETE',`64×64 Minecraft skin · ${style} · ${model}`);
 }catch(e){await i.editReply({content:'Conversion failed: '+(e instanceof Error?e.message:'Unexpected error')});}
}
