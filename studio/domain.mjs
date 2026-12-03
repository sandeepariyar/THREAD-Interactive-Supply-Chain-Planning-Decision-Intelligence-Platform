// THREAD Studio: independent configuration prototype. No production data.
export const sources = Object.freeze({inventory:["stock","demand"],capacity:["utilization","available"],risk:["exposure","shortfall"]});
export const plugins = Object.freeze({metric:{label:"Metric",kind:"number"},trend:{label:"Trend",kind:"series"},table:{label:"Table",kind:"rows"}});
export const initial = () => ({name:"Planning overview",role:"planner",threshold:85,components:[{id:"stock",type:"metric",label:"Available inventory",source:"inventory",field:"stock"},{id:"risk",type:"trend",label:"Demand exposure",source:"risk",field:"exposure"}]});
export function validate(c){
 const errors=[];
 if(!c||typeof c!=="object")return ["Configuration must be an object"];
 if(typeof c.name!=="string"||!c.name.trim())errors.push("Workspace name is required");
 if(!["planner","analyst"].includes(c.role))errors.push("Unknown preview role");
 if(!Number.isFinite(c.threshold)||c.threshold<0||c.threshold>100)errors.push("Threshold must be between 0 and 100");
 if(!Array.isArray(c.components)||!c.components.length)return [...errors,"At least one component required"];
 const ids=new Set();
 for(const x of c.components){
 if(!x||typeof x!=="object"){errors.push("Invalid component");continue}
 if(typeof x.id!=="string"||!x.id||ids.has(x.id))errors.push("Component IDs must be unique and nonempty");
 ids.add(x.id);
 if(typeof x.label!=="string"||!x.label.trim())errors.push("Component label required");
 if(!Object.hasOwn(plugins,x.type))errors.push("Unknown component type: "+x.type);
 if(!Object.hasOwn(sources,x.source)||!sources[x.source].includes(x.field))errors.push("Unresolved binding: "+x.source+"."+x.field);
 }return errors;
}
export function publish(draft,versions){
 const errors=validate(draft);if(errors.length)throw Error(errors.join("; "));
 return [...versions,{version:(versions.at(-1)?.version??0)+1,config:structuredClone(draft)}];
}
export function restore(versions,version){const v=versions.find(x=>x.version===version);if(!v)throw Error("Unknown version");return structuredClone(v.config)}
export function propose(c,intent){
 const next=structuredClone(c);
 if(intent==="capacity")next.components.push({id:"capacity-"+next.components.length,type:"metric",label:"Capacity utilization",source:"capacity",field:"utilization"});
 else if(intent==="risk")next.threshold=75;
 else throw Error("Unknown template");
 return next;
}
export function diff(a,b){return ["name","role","threshold","components"].filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k])).map(k=>({field:k,before:a[k],after:b[k]}))}
export const fixture={inventory:{stock:1240,demand:980},capacity:{utilization:82,available:18},risk:{exposure:16,shortfall:42}};
