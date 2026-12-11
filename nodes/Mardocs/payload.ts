export function renderPayload(inputFormat:string,content:string,theme:string,output:string,options:Record<string,unknown>){
 if(!['markdown','html'].includes(inputFormat))throw new Error('Choose Markdown or HTML input.');
 if(!['url','binary'].includes(output))throw new Error('Choose Download URL or PDF File output.');
 if(!content.trim())throw new Error('Content is required.');
 if(options.layout && output!=='url')throw new Error('Layout metadata requires Download URL output.');
 const optional=(name:string)=>typeof options[name]==='string' && options[name]!==''?options[name] as string:undefined;
 return{[inputFormat]:content,format:'pdf',response:output,theme,
  title:optional('title'),filename:optional('filename') ?? 'document.pdf',language:optional('language') ?? 'en',font:optional('font') ?? 'auto',
  page:{size:options.pageSize ?? 'A4',landscape:options.landscape ?? false},
  brand:{name:optional('brandName'),logo_url:optional('logoUrl'),primary_color:options.primaryColor ?? '#24483e',footer_text:options.footerText ?? '',page_numbers:options.pageNumbers ?? true},
  ...(options.cover?{cover:{title:optional('coverTitle'),subtitle:optional('coverSubtitle'),author:optional('coverAuthor'),eyebrow:optional('coverEyebrow'),date:optional('coverDate')}}:{}),
  toc:options.toc?{title:options.tocTitle || 'Contents',depth:options.tocDepth ?? 2}:false,layout:!!options.layout};
}
