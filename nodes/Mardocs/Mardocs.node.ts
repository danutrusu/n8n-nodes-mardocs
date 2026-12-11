import {NodeConnectionTypes,NodeOperationError,type IExecuteFunctions,type INodeExecutionData,type INodeType,type INodeTypeDescription} from 'n8n-workflow';
import {properties} from './properties';
import {renderPayload} from './payload';
export class Mardocs implements INodeType{
 description:INodeTypeDescription={displayName:'mardocs',name:'mardocs',icon:'file:mardocs.svg',group:['transform'],version:1,subtitle:'Generate PDF',description:'Generate branded PDFs from Markdown or HTML, with charts and Mermaid',defaults:{name:'mardocs'},inputs:[NodeConnectionTypes.Main],outputs:[NodeConnectionTypes.Main],credentials:[{name:'mardocsApi',required:true}],usableAsTool:true,properties};
 async execute(this:IExecuteFunctions):Promise<INodeExecutionData[][]>{
  const items=this.getInputData(),results:INodeExecutionData[]=[];
  for(let i=0;i<items.length;i++){
   try{
    const output=this.getNodeParameter('output',i) as string;
    const options=this.getNodeParameter('options',i,{}) as Record<string,unknown>;
    const body=renderPayload(this.getNodeParameter('inputFormat',i) as string,this.getNodeParameter('content',i) as string,this.getNodeParameter('theme',i) as string,output,options);
    // Never retry generation automatically: a timed-out request may have used a credit.
    const result=await this.helpers.httpRequestWithAuthentication.call(this,'mardocsApi',{method:'POST',url:'https://mardocs.co/api/v1/render',body,headers:{'Content-Type':'application/json'},json:output==='url',encoding:output==='binary'?'arraybuffer':undefined,timeout:60000,disableFollowRedirect:true});
    if(output==='binary'){
     const property=String(options.binaryProperty || 'data');
     results.push({json:{filename:body.filename},binary:{[property]:await this.helpers.prepareBinaryData(Buffer.from(result as ArrayBuffer),body.filename,'application/pdf')},pairedItem:{item:i}});
    }else results.push({json:result,pairedItem:{item:i}});
   }catch(error){
    const failure=new NodeOperationError(this.getNode(),error instanceof Error?error:new Error('PDF generation failed'),{itemIndex:i});
    if(!this.continueOnFail())throw failure;
    results.push({json:{error:failure.message},pairedItem:{item:i}});
   }
  }
  return[results];
 }
}
