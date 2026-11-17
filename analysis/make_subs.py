# Rebuild Firebase-style submissions from the exported CSV so the teacher dashboard can be re-rendered from real class data
import pandas as pd, json, sys
csv = sys.argv[1] if len(sys.argv)>1 else 'data.csv'
d = pd.read_csv(csv, keep_default_na=False)
subs = {}
for sid, g in d.groupby('student'):
    f = g.iloc[0]
    subs['s%s' % sid] = {
        'ts': int(pd.Timestamp(f.timestamp).timestamp()*1000),
        'order': ','.join(g.candidate), 'picks': ','.join(g[g.picked==1].candidate),
        'dwell': {r.candidate: int(r.dwell_ms) for r in g.itertuples()},
        'cookie': f.cookie_answer, 'cookieMs': int(f.cookie_ms), 'offer': f.offer_answer,
        'moreInfo': int(f.tell_me_more_presses), 'delivery': f.delivery_method,
        'sold': f.fields_sold, 'scope': f.scope, 'records': int(f.records_sold),
        'sensitive': int(f.sensitive_fields_sold), 'revenue': float(f.revenue_eur), 'comfort': int(f.comfort_1to5)}
json.dump(subs, open('subs.json','w'))
print(len(subs), 'submissions')
