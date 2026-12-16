"""Train and export an RBF SVC for portable backend inference."""
from pathlib import Path
import json
import numpy as np
import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import MinMaxScaler
from sklearn.svm import SVC
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_predict
from sklearn.metrics import accuracy_score, roc_auc_score, confusion_matrix, f1_score

ROOT = Path(__file__).resolve().parent
FEATURES = ['Size','Weight','Sweetness','Crunchiness','Juiciness','Ripeness','Acidity']
df = pd.read_csv(ROOT / 'data/apple_quality.csv')
df[FEATURES] = df[FEATURES].apply(pd.to_numeric, errors='coerce')
df = df.dropna(subset=FEATURES+['Quality'])
df = df[df['Quality'].isin(['good','bad'])]
X, y = df[FEATURES], df['Quality'].map({'good':0,'bad':1})
X_train, X_test, y_train, y_test = train_test_split(X,y,test_size=.2,random_state=42,stratify=y)
# The notebook's Robust -> Standard -> MinMax transformations are affine:
# applying MinMax directly is equivalent, and fitting only on training avoids leakage.
pipe = Pipeline([('scale', MinMaxScaler()),('svc', SVC(kernel='rbf',C=10,gamma='scale'))])
oof = cross_val_predict(pipe,X_train,y_train,cv=StratifiedKFold(5,shuffle=True,random_state=42),method='decision_function')
cal = LogisticRegression().fit(oof.reshape(-1,1),y_train)
pipe.fit(X_train,y_train)
scores=pipe.decision_function(X_test)
p_bad=cal.predict_proba(scores.reshape(-1,1))[:,1]
pred=(p_bad>=.5).astype(int)
svc=pipe.named_steps['svc']; scaler=pipe.named_steps['scale']
examples={}
for name, target in [('good',0),('bad',1)]:
    eligible = np.flatnonzero((y_test.to_numpy() == target) & (pred == target))
    confidence = (1-p_bad if target==0 else p_bad)
    row = eligible[np.argmin(np.abs(confidence[eligible]-.96))]
    examples[name]={f:round(float(X_test.iloc[row][f]),6) for f in FEATURES}
obj={
    'features':FEATURES,
    'samples':int(len(df)),
    'train_count':int(len(X_train)),
    'test_count':int(len(X_test)),
    'metrics':{'accuracy':float(accuracy_score(y_test,pred)), 'roc_auc':float(roc_auc_score(y_test,p_bad)), 'f1_bad':float(f1_score(y_test,pred)), 'confusion_matrix':confusion_matrix(y_test,pred,labels=[0,1]).tolist()},
    'ranges':{f:{'min':float(X[f].min()),'max':float(X[f].max()),'median':float(X[f].median())} for f in FEATURES},
    'examples':examples,
    'scale':scaler.scale_.tolist(),'offset':scaler.min_.tolist(),
    'support_vectors':svc.support_vectors_.tolist(),
    'dual_coef':svc.dual_coef_[0].tolist(),
    'gamma':float(svc._gamma),'intercept':float(svc.intercept_[0]),
    'calibration':{'coefficient':float(cal.coef_[0,0]),'intercept':float(cal.intercept_[0])}
}
(ROOT/'model').mkdir(exist_ok=True)
(ROOT/'model/model.json').write_text(json.dumps(obj,separators=(',',':')),encoding='utf8')
# Independent Python reference values for JS parity tests.
check=[]
for i in [0,1,2,3,10,20,50,100,200,500]:
  check.append({'inputs':{f:float(X_test.iloc[i][f]) for f in FEATURES},'p_bad':float(p_bad[i]),'quality':'bad' if pred[i] else 'good'})
(ROOT/'model/checks.json').write_text(json.dumps(check,indent=2),encoding='utf8')
print(json.dumps({k:obj[k] for k in ['samples','train_count','test_count','metrics','ranges','examples']},indent=2))
