const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const app=fs.readFileSync('public_html/assets/app.js','utf8');
const loader=app.slice(app.indexOf('async function getJSON('), app.indexOf("for(const id of ['query'", app.indexOf('async function getJSON(')));
const initial=app.slice(app.lastIndexOf('(async()=>{'));
function harness(snapshot){
 const calls=[];const elements={};
 const context=vm.createContext({fetch:async(path,options)=>{calls.push({path,options});return {ok:true,json:async()=>snapshot};}});
 vm.runInContext(`var rows=[],details={},refreshedAt=null,refreshMeta=null,busy=false,renders=0;
 var elements={};function $(id){return elements[id]||(elements[id]={textContent:'',disabled:false,innerHTML:''});}
 function populateOptions(){}function render(){renders++;}`,context);
 vm.runInContext(loader,context);
 return {context,calls};
}
const snapshot={rows:[{id:1}],details:{1:{id:1,checkedAt:'2026-12-14T04:05:00Z'}},checkedAt:'2026-12-14T04:10:00Z'};
test('initial page loads only the static snapshot and renders its data',async()=>{
 const {context,calls}=harness(snapshot);
 await vm.runInContext(initial,context);
 assert.equal(calls.length,1);assert.equal(calls[0].path,'data/snapshot.json');assert.equal(calls[0].options.cache,'no-cache');
 assert.equal(context.details[1].checkedAt,snapshot.details[1].checkedAt);assert.equal(context.renders,1);
});
test('reload uses static data and shows the new per-listing timestamp',async()=>{
 const {context,calls}=harness(snapshot);await vm.runInContext('refresh()',context);
 assert.equal(calls[0].path,'data/snapshot.json');assert.equal(context.details[1].checkedAt,snapshot.details[1].checkedAt);assert.equal(context.elements.refresh.disabled,false);
});
test('a failed static reload retains the last successful data',async()=>{
 const {context}=harness(snapshot);await vm.runInContext(initial,context);
 context.fetch=async()=>({ok:false});await vm.runInContext('refresh()',context);
 assert.equal(context.details[1].checkedAt,snapshot.details[1].checkedAt);assert.match(context.elements.notice.textContent,/последните налични/);assert.equal(context.elements.refresh.disabled,false);
});
test('the initial upload includes a readable complete public snapshot',()=>{
 const data=JSON.parse(fs.readFileSync('public_html/data/snapshot.json','utf8'));
 assert.ok(data.rows.length>0);for(const row of data.rows)assert.equal(data.details[row.id].id,row.id);
});
