// Inference runs on the server, not in the browser.
export function predict(model, inputs) {
  const x = model.features.map((f,i)=>inputs[f]*model.scale[i]+model.offset[i]);
  // RBF SVC: sum(alpha_i * exp(-gamma * squared distance)) + intercept.
  let score=model.intercept;
  for(let i=0;i<model.support_vectors.length;i++){
    const sv=model.support_vectors[i];
    let d=0;
    for(let j=0;j<x.length;j++) d+=(x[j]-sv[j])**2;
    score+=model.dual_coef[i]*Math.exp(-model.gamma*d);
  }
  const z=model.calibration.coefficient*score+model.calibration.intercept;
  const bad=1/(1+Math.exp(-z)),good=1-bad;
  return {quality:bad>=.5?'bad':'good',probabilities:{good,bad},confidence:Math.max(good,bad)};
}
export function publicInfo(model){
  const {features,ranges,samples,train_count,test_count,metrics,examples}=model;
  return {features,ranges,samples,train_count,test_count,metrics,examples,model:'RBF SVC',version:'1.0.0'};
}
export function validate(model, inputs) {
  if(!inputs || typeof inputs!=='object' || Array.isArray(inputs)) return {error:'JSON nesnesi gerekli.'};
  const errors={};
  for(const f of model.features){
    const val=inputs[f],{min,max}=model.ranges[f];
    if(typeof val!=='number' || !Number.isFinite(val)) errors[f]='Geçerli bir sayı girin.';
    else if(val < min || val > max) errors[f]=`Değer ${min.toFixed(4)} ile ${max.toFixed(4)} arasında olmalı.`;
  }
  return Object.keys(errors).length?{error:'Girişleri kontrol edin.',fields:errors}:null;
}
