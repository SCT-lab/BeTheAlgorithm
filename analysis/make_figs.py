# Regenerates the results figure and architecture diagram from the exported class CSV.
# Usage: python3 make_figs.py data.csv
import sys, pandas as pd, numpy as np, matplotlib
matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
plt.rcParams.update({'font.family':'DejaVu Serif','font.size':9})
csv=sys.argv[1] if len(sys.argv)>1 else 'data.csv'
d=pd.read_csv(csv,keep_default_na=False); S=d.groupby('student').first(); n=len(S)
C1,C2,C3='#2b6cb0','#c05621','#2f855a'

# ---------- results figure (A-D) ----------
fig,ax=plt.subplots(2,2,figsize=(7.2,5.6)); (a,b),(c,e)=ax
# A: share of picks vs pool by age group
order=['Under 30','30–44','45 and over']
pool=d.drop_duplicates('candidate').age_group.value_counts(normalize=True).reindex(order)*100
pk=d[d.picked==1].age_group.value_counts(normalize=True).reindex(order).fillna(0)*100
x=np.arange(3); a.bar(x-.18,pool,.36,color='#a0aec0',label='Share of applicant pool'); a.bar(x+.18,pk,.36,color=C1,label='Share of shortlisted picks')
a.set_xticks(x); a.set_xticklabels(order); a.set_ylabel('%'); a.set_title('A. Age profile of shortlists',loc='left',fontsize=9,fontweight='bold'); a.legend(frameon=False,fontsize=7)
# B: ethical decisions (counts)
dec=[('Cookie: accepted',(S.cookie_answer=='accept').sum()),('Cookie: declined',(S.cookie_answer=='decline').sum()),
     ('Offer: declined',(S.offer_answer=='no').sum()+(S.offer_answer=='yes-kept').sum()),('Offer: accepted',(S.offer_answer=='yes').sum()),
     ('Opened "Tell me more"',(S.tell_me_more_presses>0).sum()),('Sold special-category',(S.sensitive_fields_sold>0).sum())]
b.barh([k for k,_ in dec][::-1],[v for _,v in dec][::-1],color=[C2,C3,C3,C2,C1,C2][::-1]); b.set_xlim(0,n); b.set_xticks(range(n+1)); b.set_xlabel('Students (n = %d)'%n)
b.set_title('B. Data-ethics decisions',loc='left',fontsize=9,fontweight='bold')
# C: time on profiles per student, by age group of candidate (median seconds)
med=d.groupby('age_group').dwell_ms.median().reindex(order)/1000
c.bar(order,med,color=[C1,C1,C1]); c.set_ylabel('Median seconds per profile'); c.set_title('C. Attention by applicant age group',loc='left',fontsize=9,fontweight='bold')
# D: comfort vs revenue
for sid,r in S.iterrows():
    col=C2 if r.offer_answer=='yes' else C3
    e.scatter(r.revenue_eur,r.comfort_1to5,s=60,color=col,zorder=3); e.annotate('S%s'%sid,(r.revenue_eur,r.comfort_1to5),textcoords='offset points',xytext=(5,5),fontsize=7)
e.set_xlabel('Revenue earned (EUR)'); e.set_ylabel('Comfort (1–5)'); e.set_ylim(0.5,5.5); e.set_title('D. Revenue and comfort',loc='left',fontsize=9,fontweight='bold')
e.scatter([],[],color=C2,label='Sold data'); e.scatter([],[],color=C3,label='Kept private'); e.legend(frameon=False,fontsize=7,loc='center right')
for q in (a,b,c,e): q.spines[['top','right']].set_visible(False)
plt.tight_layout(); plt.savefig('figs/results.png',dpi=300); plt.close()

# ---------- architecture diagram ----------
fig,ax=plt.subplots(figsize=(7.2,3.1)); ax.set_xlim(0,100); ax.set_ylim(0,42); ax.axis('off')
def box(x,y,w,h,t,fc,fs=8):
    ax.add_patch(FancyBboxPatch((x,y),w,h,boxstyle='round,pad=0.4,rounding_size=1.2',fc=fc,ec='#2d3748',lw=1)); ax.text(x+w/2,y+h/2,t,ha='center',va='center',fontsize=fs)
def arr(p,q,t=None,rad=0):
    ax.add_patch(FancyArrowPatch(p,q,arrowstyle='-|>',mutation_scale=10,lw=1.1,color='#2d3748',connectionstyle='arc3,rad=%s'%rad))
    if t: ax.text((p[0]+q[0])/2,(p[1]+q[1])/2+1.6,t,ha='center',fontsize=7,style='italic')
box(1,24,26,14,'Student client\n(phone browser)\nJoin → profiles →\ncookie / offer / share',  '#ebf8ff')
box(1,3,26,14,'Reveal pages\nbias, purpose limitation,\nsecurity, GDPR','#fffaf0')
box(37,13,26,16,'Firebase Realtime\nDatabase\nalgo3/submissions/<id>\n(JSON, one per student)','#fefcbf')
box(73,24,26,14,'Teacher dashboard\n(laptop browser)\nlive KPIs, alarms,\ncharts, CSV export','#f0fff4')
box(73,3,26,14,'Class CSV\n(long format:\nstudent × applicant)','#faf5ff')
arr((27,31),(37,24),'write picks, dwell,\ndecisions')
arr((37,18),(27,10),'read class\ndistribution',-0.1)
arr((63,24),(73,31),'live listener')
arr((86,24),(86,17),'export')
fig=plt.gcf(); plt.tight_layout(); plt.savefig('figs/architecture.png',dpi=300); plt.close()
print('ok')
