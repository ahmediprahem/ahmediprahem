import json, math
FX=56.1; SAR=FX/3.75
PRICE={'EG':{'b':{1:399,3:1139,6:2149,12:3990},'p':{1:799,3:2279,6:4299,12:7990},'c':{1:2000,3:5700,6:10800,12:20000}},
       'SA':{'b':{1:99,3:285,6:535,12:990},'p':{1:199,3:569,6:1075,12:1990},'c':{1:499,3:1425,6:2695,12:4990}},
       'US':{'b':{1:19,3:54,6:103,12:190},'p':{1:39,3:111,6:211,12:390},'c':{1:99,3:282,6:535,12:990}}}
CUR={'EG':1,'SA':SAR,'US':FX}; VAT={'EG':.14,'SA':.15,'US':0}
MKT={'EG':.80,'SA':.15,'US':.05}
BILL={1:.50,3:.20,6:.10,12:.20}
AI_ALLOW={'b':150,'p':600,'c':2000,'f':20}; AI_USE=.5; AI_REQ=0.0025
VO_H={'b':2,'p':10,'c':30}; VO_USE=.3; PPL=6; VO_FREE=320000; VO_RATE=0.30/1000
CLIENTS={'b':15,'p':40,'c':150,'f':3}
def mix(m): return {'b':.40,'p':.60,'c':0} if m<=6 else {'b':.35,'p':.57,'c':.08}
SCEN={'base':{'t':[40,100,180,300],'churn':.035,'conv':.10},'cons':{'t':[20,50,90,150],'churn':.05,'conv':.06},'amb':{'t':[60,160,300,500],'churn':.025,'conv':.14}}
MKTG=[15000]*3+[20000]*3+[25000]*3+[30000]*3
TEAM=[0]*3+[10000]*9
def run(name):
  sc=SCEN[name]; t=[0]+sc['t']; ch=sc['churn']; months=[]
  prev=0
  for m in range(1,13):
    q=(m-1)//3; a=t[q]; b=t[q+1]; paid=a+(b-a)*((m-1)%3+1)/3
    new=max(0,paid-prev*(1-ch)); free=2*paid
    mx=mix(m); gross=0; net=0; tx=0
    for k,w in MKT.items():
      for pl,pw in mx.items():
        for per,bw in BILL.items():
          n=paid*w*pw*bw
          if not n: continue
          mon=PRICE[k][pl][per]*CUR[k]/per
          gross+=n*mon; net+=n*mon/(1+VAT[k]); tx+=n/per
    vat=gross-net
    pay=gross*.0275+tx*3
    ai_req=sum(paid*mx[p]*AI_ALLOW[p]*AI_USE for p in 'bpc')+free*AI_ALLOW['f']*AI_USE
    ai=ai_req*AI_REQ*FX
    vmin=sum(paid*mx[p]*VO_H[p]*VO_USE*PPL*60 for p in 'bpc')
    voice=max(0,vmin-VO_FREE)*VO_RATE*FX
    endc=sum(paid*mx[p]*CLIENTS[p] for p in 'bpc')+free*CLIENTS['f']
    infra=(5+endc*0.0005)*FX
    fixed=(11.17/12)*FX + (20*FX if m>=4 else 0) + (26*FX if m>=7 else 0)
    once=((99+25+500+1000)*FX if m==1 else 0)
    var=pay+ai+voice+infra
    gp=net-var
    op=gp-fixed-once
    pre=op-MKTG[m-1]-TEAM[m-1]
    months.append(dict(m=m,paid=paid,new=new,free=free,gross=gross,vat=vat,net=net,pay=pay,ai=ai,ai_req=ai_req,voice=voice,vmin=vmin,infra=infra,fixed=fixed,once=once,var=var,gp=gp,op=op,mktg=MKTG[m-1],team=TEAM[m-1],pre=pre,endc=endc))
    prev=paid
  Q=[]
  for q in range(4):
    ms=months[q*3:q*3+3]; d={k:sum(x[k] for x in ms) for k in ms[0] if k not in('m','paid','free','endc')}
    d['paid']=ms[-1]['paid']; d['free']=ms[-1]['free']; d['endc']=ms[-1]['endc']; Q.append(d)
  Y={k:sum(q[k] for q in Q) for k in Q[0] if k not in('paid','free','endc')}
  tax=max(0,Y['pre'])*.225; Y['tax']=tax; Y['net_profit']=Y['pre']-tax
  Y['op_tax']=max(0,Y['op'])*.225; Y['op_net']=Y['op']-Y['op_tax']
  # quarterly tax provision proportional to positive quarters
  for q in Q: q['tax']=max(0,q['pre'])*.225; q['np']=q['pre']-q['tax']
  for q in Q: q['trials']=q['new']/sc['conv']; q['mrr']=0
  for i,q in enumerate(Q): q['mrr']=months[i*3+2]['gross']
  return months,Q,Y
out={}
for s in SCEN:
  months,Q,Y=run(s); out[s]={'Q':Q,'Y':Y,'M12':months[-1]}
json.dump(out,open('/tmp/claude-0/s/795438803969/scratchpad/pricing/model.json','w'),indent=1)
r=lambda x:f"{x:,.0f}"
for s in SCEN:
  Q=out[s]['Q'];Y=out[s]['Y']
  print('==',s)
  for i,q in enumerate(Q): print('Q%d'%(i+1),'paid',r(q['paid']),'new',r(q['new']),'gross',r(q['gross']),'net',r(q['net']),'var',r(q['var']),'ai',r(q['ai']),'voice',r(q['voice']),'pay',r(q['pay']),'gp%',round(q['gp']/q['net']*100,1),'op',r(q['op']),'pre',r(q['pre']),'np',r(q['np']))
  print('Y gross',r(Y['gross']),'net',r(Y['net']),'op',r(Y['op']),'pre',r(Y['pre']),'tax',r(Y['tax']),'NP',r(Y['net_profit']))
m=out['base']['M12']; print('M12 base ARPU gross',r(m['gross']/m['paid']),'net',r(m['net']/m['paid']),'var/paid',r(m['var']/m['paid']))
