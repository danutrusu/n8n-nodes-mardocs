import type {IAuthenticateGeneric,ICredentialType,INodeProperties} from 'n8n-workflow';
export class MardocsApi implements ICredentialType{
 name='mardocsApi';displayName='mardocs API';documentationUrl='https://mardocs.co/docs';
 properties:INodeProperties[]=[{displayName:'API Key',name:'apiKey',type:'string',typeOptions:{password:true},default:'',required:true,description:'Create an API key in your mardocs dashboard'}];
 authenticate:IAuthenticateGeneric={type:'generic',properties:{headers:{Authorization:'=Bearer {{$credentials.apiKey}}'}}};
}
