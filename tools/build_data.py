import json,re
t=open('gamedoc.txt').read()
def chunks_after(start_marker, name, occurrence_from=0):
    i=t.find(start_marker, occurrence_from); assert i>=0,(start_marker)
    j=t.find(name,i)
    seg=t[j:j+1400]
    out=[]
    for k in (1,2,3):
        m=re.search(r'\n%d \n"(.*?)"\s*\n'%k, seg, re.S)
        assert m,(name,k)
        txt=m.group(1)
        txt=re.sub(r'\n(ท่อน|ข้อความ|ป้ายท่อน|คำแนะนำ|ข้อมูลสำคัญ|เหตุการณ์|ความคิดเห็น) ?','',txt)  # page-break artefacts
        txt=txt.replace(' \n',' ').replace('\n','')
        rest=seg[m.end():]
        tag=re.match(r'\s*(\S+)',rest).group(1)
        if k==2 and name=='พี่บารมี' and 'Round 2' not in start_marker: tag='คำแนะนำ'
        out.append({'text':txt.strip(),'tag':tag})
    return out
r1s=t.find('Round 1: ใครพูดอะไร?')
R1={n:chunks_after('Round 1: ใครพูดอะไร?',n) for n in ['ปู่โมจิ','แม่มะนาว','น้องบิงซู','พี่บารมี']}
r2s=t.find('Round 2: จับโป๊ะเสียงปลอม')
R2={n:chunks_after('Round 2: จับโป๊ะเสียงปลอม',n+' (Round 2)') for n in ['ปู่โมจิ','แม่มะนาว','น้องบิงซู','พี่บารมี']}
# fix: Barami R1 chunk2 text spans a page break
for r in (R1,R2):
  for n,cs in r.items():
    for c in cs: print(n,c['tag'],'|',c['text'])
json.dump({'R1':R1,'R2':R2},open('/home/claude/speech.json','w'),ensure_ascii=False,indent=1)
