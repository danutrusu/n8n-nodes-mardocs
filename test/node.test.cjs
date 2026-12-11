const {test}=require('node:test');const assert=require('node:assert/strict');
const {Mardocs}=require('../dist/nodes/Mardocs/Mardocs.node.js');
const {MardocsApi}=require('../dist/credentials/MardocsApi.credentials.js');
function context(params,request,continueOnFail=false){return{getInputData:()=>[{json:{id:1}},{json:{id:2}}],getNodeParameter:(name,i,fallback)=>params[name]??fallback,getNode:()=>({name:'mardocs',type:'mardocs',typeVersion:1,position:[0,0],parameters:{}}),continueOnFail:()=>continueOnFail,helpers:{httpRequestWithAuthentication:request,prepareBinaryData:async(data,fileName,mimeType)=>({data:data.toString('base64'),fileName,mimeType})}};}
test('URL mode maps all options, preserves pairing and authenticates each item',async()=>{
 let calls=0;const node=new Mardocs();
 const output=await node.execute.call(context({inputFormat:'markdown',content:'# Hello',theme:'proposal',output:'url',options:{cover:true,coverTitle:'Report',toc:true,tocDepth:3,brandName:'Acme',logoUrl:'https://example.com/logo.png',font:'lora',landscape:true,layout:true}},async(type,request)=>{
  calls++;assert.equal(type,'mardocsApi');assert.equal(request.url,'https://mardocs.co/api/v1/render');assert.equal(request.body.cover.title,'Report');assert.equal(request.body.toc.depth,3);assert.equal(request.body.brand.name,'Acme');assert.equal(request.body.layout,true);assert.equal(request.body.page.landscape,true);return{url:'https://mardocs.co/d/test.pdf'};
 }));
 assert.equal(calls,2);assert.equal(output[0][1].pairedItem.item,1);assert.equal(output[0][0].json.url,'https://mardocs.co/d/test.pdf');
 const credentials=new MardocsApi();assert.equal(credentials.properties[0].typeOptions.password,true);assert.match(credentials.authenticate.properties.headers.Authorization,/credentials.apiKey/);
});
test('HTML binary output is ready to attach to an email',async()=>{
 const output=await new Mardocs().execute.call(context({inputFormat:'html',content:'<h1>Hello</h1>',theme:'minimal',output:'binary',options:{filename:'report.pdf',binaryProperty:'attachment'}},async(_type,request)=>{assert.equal(request.body.html,'<h1>Hello</h1>');assert.equal(request.body.markdown,undefined);assert.equal(request.encoding,'arraybuffer');return Buffer.from('%PDF-fixture');}));
 assert.equal(output[0][0].binary.attachment.mimeType,'application/pdf');assert.equal(output[0][0].binary.attachment.fileName,'report.pdf');
});
test('invalid options and HTTP failures do not retry or consume following items unless Continue On Fail is enabled',async()=>{
 let calls=0;const params={inputFormat:'markdown',content:'# Hello',theme:'executive',output:'url',options:{}};
 const fail=async()=>{calls++;throw Error('Rate limited; retry after 60 seconds');};
 await assert.rejects(new Mardocs().execute.call(context(params,fail)),/Rate limited/);assert.equal(calls,1);
 calls=0;const output=await new Mardocs().execute.call(context(params,fail,true));assert.equal(calls,2);assert.equal(output[0][1].pairedItem.item,1);
 calls=0;await assert.rejects(new Mardocs().execute.call(context({...params,output:'binary',options:{layout:true}},fail)),/Download URL/);assert.equal(calls,0);
});
