import sharp from 'sharp';
const allowed=new Set(['image/jpeg','image/png','image/webp']);
export async function validatePhoto(buffer:Buffer,mime:string,maxBytes:number){if(!allowed.has(mime))throw new Error('Upload must be JPG, PNG or WEBP.');if(!buffer.length||buffer.length>maxBytes)throw new Error('Photo is empty or too large.');const m=await sharp(buffer,{limitInputPixels:25000000}).metadata();if(!m.width||!m.height||m.width<32||m.height<32||!['jpeg','png','webp'].includes(m.format??''))throw new Error('Invalid or unsupported image.');return m;}
